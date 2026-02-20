/**
 * Admin Service Management Service
 * Handles medical services management for admin panel
 */
import { api, PaginatedResponse } from '../api';
import { Service, CreateServiceDto, UpdateServiceDto, AdminServiceStats } from '../../types/service';

// ===========================================
// Types
// ===========================================

export interface ServiceFilterParams {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
  isActive?: boolean;
  isFeatured?: boolean;
  isAvailable24h?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

// ===========================================
// Service
// ===========================================

export const adminServiceService = {
  /**
   * Get all services (admin - paginated)
   * Supports filtering by category, status, featured, and search
   */
  async getAll(filters?: ServiceFilterParams): Promise<PaginatedResponse<Service>> {
    const params: Record<string, string | number> = {
      page: filters?.page || 1,
      pageSize: filters?.pageSize || 20,
    };

    // Add search filter
    if (filters?.search) {
      params.search = filters.search;
    }

    // Add category filter
    if (filters?.category) {
      params.category = filters.category;
    }

    // Add isActive filter - convert boolean to string explicitly for query params
    if (filters?.isActive !== undefined) {
      params.isActive = filters.isActive ? 'true' : 'false';
    }

    // Add isFeatured filter - convert boolean to string explicitly
    if (filters?.isFeatured !== undefined) {
      params.isFeatured = filters.isFeatured ? 'true' : 'false';
    }

    // Add isAvailable24h filter - convert boolean to string explicitly
    if (filters?.isAvailable24h !== undefined) {
      params.isAvailable24h = filters.isAvailable24h ? 'true' : 'false';
    }

    // Add sorting
    if (filters?.sortBy) {
      params.sortBy = filters.sortBy;
    }
    if (filters?.sortOrder) {
      params.sortOrder = filters.sortOrder;
    }

    // Use getPaginated to properly handle the backend's paginated response format
    return api.getPaginated<Service>('/admin/services', params);
  },

  /**
   * Get service by ID
   */
  async getById(id: string): Promise<Service> {
    return api.get<Service>(`/admin/services/${id}`);
  },

  /**
   * Get admin statistics
   */
  async getStats(): Promise<AdminServiceStats> {
    return api.get<AdminServiceStats>('/admin/services/stats');
  },

  /**
   * Create new service
   */
  async create(data: CreateServiceDto): Promise<Service> {
    return api.post<Service>('/admin/services', data);
  },

  /**
   * Update service
   */
  async update(id: string, data: UpdateServiceDto): Promise<Service> {
    return api.put<Service>(`/admin/services/${id}`, data);
  },

  /**
   * Delete service
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/admin/services/${id}`);
  },

  /**
   * Toggle service active status
   */
  async toggleActive(id: string): Promise<Service> {
    return api.post<Service>(`/admin/services/${id}/toggle-active`, {});
  },

  /**
   * Toggle featured status
   */
  async toggleFeatured(id: string): Promise<Service> {
    return api.post<Service>(`/admin/services/${id}/toggle-featured`, {});
  },
};

export default adminServiceService;
