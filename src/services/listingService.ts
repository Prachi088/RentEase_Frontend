import { AnyListing, ApiResponse, SearchFiltersState, ListingStatus } from '../types';
import { apiClient } from './api/apiClient';
import { API_BASE_URL } from '../constants';

type ListingSummary = {
  id: string; title: string; category: string; subCategory?: string;
  providerId?: string; providerName?: string;
  price: number; pricingUnit?: string; securityDeposit?: number; ownerType?: string;
  verified?: boolean; locality?: string; city?: string; maskedAddress?: string;
  status?: ListingStatus;
  rating?: number | null; reviewCount?: number | null; featured?: boolean;
  coverImage?: string | null; keyFeatures?: string[];
};
type ListingPage = { content: ListingSummary[]; page: number; size: number; totalElements: number; totalPages: number };
type UploadedImage = { url: string };

function resolveImageUrl(url?: string | null): string {
  if (!url) return '';
  try { return new URL(url, API_BASE_URL).toString(); }
  catch { return url; }
}

function toListing(dto: ListingSummary): AnyListing {
  const category = (['RESIDENTIAL', 'VEHICLE', 'COMMERCIAL', 'EVENT'].includes(dto.category)
    ? dto.category : 'RESIDENTIAL') as AnyListing['category'];
  const base = {
    id: dto.id, title: dto.title, description: '', category,
    listerType: dto.ownerType === 'BROKER' ? 'BROKER' as const : 'OWNER' as const,
    listerId: dto.providerId || '', listerName: dto.providerName || '', listerRating: 0, listerVerified: !!dto.verified,
    location: { city: dto.city || '', locality: dto.locality || '', pincode: '', maskedAddress: dto.maskedAddress || '', coordinates: { lat: 0, lng: 0 } },
    price: Number(dto.price) || 0, priceUnit: (dto.pricingUnit || '/month') as AnyListing['priceUnit'],
    securityDeposit: Number(dto.securityDeposit) || 0, images: dto.coverImage ? [resolveImageUrl(dto.coverImage)] : [],
    status: (dto.status || 'ACTIVE') as ListingStatus, isVerified: !!dto.verified, rating: Number(dto.rating) || 0,
    reviewCount: Number(dto.reviewCount) || 0, featured: !!dto.featured, createdAt: '',
  };
  const subtype = (dto.subCategory || '') as string;
  if (category === 'VEHICLE') return { ...base, category, subType: subtype as 'CAR' | 'BIKE' | 'SCOOTER', brand: '', model: '', year: 0, transmission: 'MANUAL', fuelType: 'PETROL', seats: 0, deliveryAvailable: false, documentsVerified: false, features: dto.keyFeatures || [] } as AnyListing;
  if (category === 'EVENT') return { ...base, category, subType: subtype as 'MARRIAGE_GARDEN', guestCapacityMin: 0, guestCapacityMax: 0, venueType: 'BOTH', roomsAvailable: 0, parkingCapacityCars: 0, amenities: dto.keyFeatures || [] } as AnyListing;
  if (category === 'COMMERCIAL') return { ...base, category, subType: subtype as 'SHOP', carpetAreaSqFt: 0, parkingSpots: 0, amenities: dto.keyFeatures || [] } as AnyListing;
  return { ...base, category, subType: subtype as 'FLAT', bedrooms: 0, bathrooms: 0, furnishing: 'UNFURNISHED', carpetAreaSqFt: 0, amenities: dto.keyFeatures || [], availableFrom: '' } as AnyListing;
}

function failure<T>(error: unknown): ApiResponse<T> {
  return { success: false, message: error instanceof Error ? error.message : 'Unable to reach the RentEase service.', data: null as T };
}

export const listingService = {
  async uploadListingImage(file: File): Promise<ApiResponse<UploadedImage>> {
    const form = new FormData();
    form.append('file', file);
    try { return await apiClient.postForm<UploadedImage>('/v1/provider/uploads/images', form); }
    catch (error) { return failure(error); }
  },
  async getListings(filters?: Partial<SearchFiltersState>): Promise<ApiResponse<AnyListing[]>> {
    const f = filters || {};
    const params: Record<string, string | number | boolean> = { page: 0, size: 50 };
    if (f.category && f.category !== 'ALL') params.category = f.category;
    const subCategory = f.resType && f.resType !== 'ALL' ? f.resType : f.vehType && f.vehType !== 'ALL' ? f.vehType : undefined;
    if (subCategory) params.subCategory = subCategory;
    if (f.city) params.city = f.city;
    if (f.locality && f.locality !== 'ALL') params.locality = f.locality;
    if (f.minPrice !== undefined) params.minPrice = f.minPrice;
    if (f.maxPrice !== undefined) params.maxPrice = f.maxPrice;
    if (f.listerType && f.listerType !== 'ALL') params.ownerType = f.listerType === 'OWNER' ? 'DIRECT_OWNER' : 'BROKER';
    if (f.verifiedOnly) params.verifiedOnly = true;
    if (f.keyword || f.searchQuery) params.keyword = f.keyword || f.searchQuery || '';
    const sort = f.sortBy === 'price_asc' ? 'price' : 'createdAt';
    params.sortBy = sort;
    params.sortDir = f.sortBy === 'price_desc' ? 'desc' : f.sortBy === 'price_asc' ? 'asc' : 'desc';
    try {
      const response = await apiClient.get<ListingPage>('/v1/listings', params);
      const page = response.data as unknown as ListingPage;
      return { ...response, data: Array.isArray(page?.content) ? page.content.map(toListing) : [] };
    } catch (error) { return failure(error); }
  },

  async getListingById(id: string): Promise<ApiResponse<AnyListing | null>> {
    try {
      const response = await apiClient.get<ListingSummary>(`/v1/listings/${encodeURIComponent(id)}`);
      return { ...response, data: response.data ? toListing(response.data) : null };
    } catch (error) { return failure(error); }
  },

  async getProviderListings(): Promise<ApiResponse<AnyListing[]>> {
    try {
      const response = await apiClient.get<ListingPage>('/v1/provider/listings', { page: 0, size: 100 });
      const page = response.data as unknown as ListingPage;
      return { ...response, data: Array.isArray(page?.content) ? page.content.map(toListing) : [] };
    } catch (error) { return failure(error); }
  },

  async getPendingAdminListings(): Promise<ApiResponse<AnyListing[]>> {
    try {
      const response = await apiClient.get<ListingPage>('/v1/admin/listings/pending', { page: 0, size: 100 });
      const page = response.data as unknown as ListingPage;
      return { ...response, data: Array.isArray(page?.content) ? page.content.map(toListing) : [] };
    } catch (error) { return failure(error); }
  },

  async reviewAdminListing(id: string, approved: boolean): Promise<ApiResponse<null>> {
    try { return await apiClient.post<null>(`/v1/admin/listings/${encodeURIComponent(id)}/review`, { approved }); }
    catch (error) { return failure(error); }
  },

  async createListing(listingData: Partial<AnyListing>): Promise<ApiResponse<AnyListing>> {
    try {
      const payload = listingData as AnyListing & Record<string, any>;
      const category = listingData.category;
      const createRequest: Record<string, unknown> = {
        title: listingData.title,
        description: listingData.description,
        categoryId: payload.categoryId,
        subCategoryId: payload.subCategoryId,
        cityId: payload.cityId,
        localityId: payload.localityId,
        maskedAddress: listingData.location?.maskedAddress,
        fullAddress: payload.fullAddress,
        latitude: payload.latitude,
        longitude: payload.longitude,
        price: listingData.price,
        pricingUnit: listingData.priceUnit,
        securityDeposit: listingData.securityDeposit,
        ownerType: listingData.listerType === 'BROKER' ? 'BROKER' : 'DIRECT_OWNER',
        images: listingData.images || [],
      };
      if (category === 'RESIDENTIAL') Object.assign(createRequest, { bedrooms: payload.bedrooms, bathrooms: payload.bathrooms, carpetAreaSqFt: payload.carpetAreaSqFt, furnishingType: payload.furnishing, maintenanceMonthly: payload.maintenanceMonthly });
      if (category === 'VEHICLE') Object.assign(createRequest, { brand: payload.brand, model: payload.model, year: payload.year, transmission: payload.transmission, fuelType: payload.fuelType, seats: payload.seats });
      if (category === 'COMMERCIAL') Object.assign(createRequest, { carpetAreaSqFt: payload.carpetAreaSqFt });
      if (category === 'EVENT') Object.assign(createRequest, { guestCapacity: payload.guestCapacity, indoorOutdoor: payload.indoorOutdoor, parkingCapacity: payload.parkingCapacity, roomsAvailable: payload.roomsAvailable });
      const response = await apiClient.post<ListingSummary>('/v1/listings', createRequest);
      return { ...response, data: response.data ? toListing(response.data) : null as unknown as AnyListing };
    } catch (error) { return failure(error); }
  },

  async getFeaturedListings(): Promise<ApiResponse<AnyListing[]>> {
    try {
      const response = await apiClient.get<ListingSummary[]>('/v1/listings/featured');
      return { ...response, data: (response.data || []).map(toListing) };
    } catch (error) { return failure(error); }
  },

  async archiveListing(id: string): Promise<ApiResponse<null>> {
    try { return await apiClient.delete<null>(`/v1/provider/listings/${encodeURIComponent(id)}`); }
    catch (error) { return failure(error); }
  },

  async updateListingStatus(_id: string, _status: ListingStatus): Promise<ApiResponse<AnyListing | null>> {
    return { success: false, message: 'Listing status management is not available from the backend yet.', data: null };
  },
};
