import { apiClient } from './api/apiClient';
import { ApiResponse, RentalCategory } from '../types';

export interface CityOption { id: string; name: string; state: string; country: string }
export interface LocalityOption { id: string; cityId: string; name: string; pincode: string; latitude: number | null; longitude: number | null }
export interface CategoryOption { id: string; name: RentalCategory; displayLabel: string; subCategories: { id: string; code: string; displayLabel: string }[] }

export const catalogService = {
  getCities(query?: string): Promise<ApiResponse<CityOption[]>> {
    return apiClient.get('/v1/cities', query ? { query } : undefined);
  },
  getLocalities(cityId: string): Promise<ApiResponse<LocalityOption[]>> {
    return apiClient.get(`/v1/cities/${encodeURIComponent(cityId)}/localities`);
  },
  getCategories(): Promise<ApiResponse<CategoryOption[]>> {
    return apiClient.get('/v1/categories');
  },
};
