import { Booking, BookingStatus, ApiResponse } from '../types';
import { apiClient } from './api/apiClient';

type BookingDto = {
  id: string; bookingReference?: string; customerId?: string; customerName?: string;
  listingId: string; listingTitle?: string; listingCategory?: Booking['listingCategory'];
  startDate: string; endDate: string; status: string; baseAmount?: number;
  serviceFee?: number; securityDeposit?: number; taxAmount?: number; totalAmount?: number; createdAt?: string;
};
type BookingPage = { content: BookingDto[]; page: number; size: number; totalElements: number; totalPages: number };

const toBooking = (dto: BookingDto): Booking => ({
  id: dto.id, listingId: dto.listingId, listingTitle: dto.listingTitle || 'Rental listing',
  listingCategory: dto.listingCategory || 'RESIDENTIAL', listingImage: '', customerId: dto.customerId || '',
  customerName: dto.customerName || '', customerPhone: '', customerEmail: '', providerId: '', providerName: '',
  startDate: dto.startDate, endDate: dto.endDate, durationString: '', baseAmount: Number(dto.baseAmount) || 0,
  serviceFee: Number(dto.serviceFee) || 0, securityDeposit: Number(dto.securityDeposit) || 0,
  taxes: Number(dto.taxAmount) || 0, discountAmount: 0, totalAmount: Number(dto.totalAmount) || 0,
  status: dto.status as BookingStatus, paymentStatus: 'PENDING', paymentMethod: 'UPI', transactionId: '',
  createdAt: dto.createdAt || '',
});
const failure = <T,>(error: unknown): ApiResponse<T> => ({ success: false, message: error instanceof Error ? error.message : 'Unable to reach the RentEase service.', data: null as T });

export const bookingService = {
  async getBookingsForUser(_userId?: string): Promise<ApiResponse<Booking[]>> {
    try {
      const response = await apiClient.get<BookingPage>('/v1/bookings/my');
      const page = response.data as unknown as BookingPage;
      return { ...response, data: Array.isArray(page?.content) ? page.content.map(toBooking) : [] };
    } catch (error) { return failure(error); }
  },

  async getProviderBookings(): Promise<ApiResponse<Booking[]>> {
    try {
      const response = await apiClient.get<BookingPage>('/v1/provider/bookings');
      const page = response.data as unknown as BookingPage;
      return { ...response, data: Array.isArray(page?.content) ? page.content.map(toBooking) : [] };
    } catch (error) { return failure(error); }
  },

  async getBookingById(bookingId: string): Promise<ApiResponse<Booking | null>> {
    try {
      const response = await apiClient.get<BookingDto>(`/v1/bookings/${encodeURIComponent(bookingId)}`);
      return { ...response, data: response.data ? toBooking(response.data) : null };
    } catch (error) { return failure(error); }
  },

  async createBooking(payload: Omit<Booking, 'id' | 'createdAt'>): Promise<ApiResponse<Booking>> {
    try {
      const response = await apiClient.post<BookingDto>('/v1/bookings', {
        listingId: payload.listingId, startDate: payload.startDate, endDate: payload.endDate,
        specialInstructions: payload.notes || '',
      });
      return { ...response, data: response.data ? toBooking(response.data) : null as unknown as Booking };
    } catch (error) { return failure(error); }
  },

  async updateBookingStatus(bookingId: string, status: BookingStatus): Promise<ApiResponse<Booking | null>> {
    if (status === 'CANCELLED') return this.cancelBooking(bookingId);
    if (status !== 'CONFIRMED' && status !== 'REJECTED') return { success: false, message: 'Invalid booking decision.', data: null };
    try {
      const decision = await apiClient.patch<BookingDto>(`/v1/provider/bookings/${encodeURIComponent(bookingId)}/decision`, { status });
      return { ...decision, data: decision.data ? toBooking(decision.data) : null };
    } catch (error) { return failure(error); }
  },

  async cancelBooking(bookingId: string, reason = 'Customer requested cancellation'): Promise<ApiResponse<Booking | null>> {
    try {
      const response = await apiClient.post<BookingDto>(`/v1/bookings/${encodeURIComponent(bookingId)}/cancel?reason=${encodeURIComponent(reason)}`);
      return { ...response, data: response.data ? toBooking(response.data) : null };
    } catch (error) { return failure(error); }
  },
};
