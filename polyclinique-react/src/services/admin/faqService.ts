/**
 * Admin FAQ Service
 * Handles FAQ management for admin panel
 */
import { api, PaginatedResponse } from '../api';
import { FAQ, CreateFAQDto, UpdateFAQDto, AdminFAQStats } from '../../types/faq';

// ===========================================
// Types
// ===========================================

export interface FAQFilterParams {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

// ===========================================
// Service
// ===========================================

export const adminFaqService = {
  /**
   * Get all FAQs (admin - paginated)
   * Supports filtering by category, status, and search
   */
  async getAll(filters?: FAQFilterParams): Promise<PaginatedResponse<FAQ>> {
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

    // Add sorting
    if (filters?.sortBy) {
      params.sortBy = filters.sortBy;
    }
    if (filters?.sortOrder) {
      params.sortOrder = filters.sortOrder;
    }

    return api.getPaginated<FAQ>('/admin/faq', params);
  },

  /**
   * Get FAQ by ID
   */
  async getById(id: string): Promise<FAQ> {
    return api.get<FAQ>(`/admin/faq/${id}`);
  },

  /**
   * Get admin statistics
   */
  async getStats(): Promise<AdminFAQStats> {
    return api.get<AdminFAQStats>('/admin/faq/stats');
  },

  /**
   * Create new FAQ
   */
  async create(data: CreateFAQDto): Promise<FAQ> {
    return api.post<FAQ>('/admin/faq', data);
  },

  /**
   * Update FAQ
   */
  async update(id: string, data: UpdateFAQDto): Promise<FAQ> {
    return api.put<FAQ>(`/admin/faq/${id}`, data);
  },

  /**
   * Delete FAQ
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/admin/faq/${id}`);
  },

  /**
   * Toggle FAQ active status
   */
  async toggleActive(id: string): Promise<FAQ> {
    return api.post<FAQ>(`/admin/faq/${id}/toggle-active`, {});
  },
};

export default adminFaqService;
