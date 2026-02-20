/**
 * Admin Testimonial Service
 * Handles testimonial management for admin panel
 */
import { api, PaginatedResponse } from '../api';
import { 
  Testimonial, 
  CreateTestimonialDto, 
  UpdateTestimonialDto, 
  AdminTestimonialStats, 
  TestimonialFilterParams 
} from '../../types/testimonial';

// ===========================================
// Service
// ===========================================

export const adminTestimonialService = {
  /**
   * Get all testimonials (admin - paginated)
   * Supports filtering by department, rating, status, featured, and search
   */
  async getAll(filters?: TestimonialFilterParams): Promise<PaginatedResponse<Testimonial>> {
    const params: Record<string, string | number> = {
      page: filters?.page || 1,
      pageSize: filters?.pageSize || 20,
    };

    // Add search filter
    if (filters?.search) {
      params.search = filters.search;
    }

    // Add department filter
    if (filters?.department) {
      params.department = filters.department;
    }

    // Add rating filter
    if (filters?.rating !== undefined) {
      params.rating = filters.rating;
    }

    // Add isActive filter - convert boolean to string explicitly for query params
    if (filters?.isActive !== undefined) {
      params.isActive = filters.isActive ? 'true' : 'false';
    }

    // Add isFeatured filter - convert boolean to string explicitly for query params
    if (filters?.isFeatured !== undefined) {
      params.isFeatured = filters.isFeatured ? 'true' : 'false';
    }

    // Add sorting
    if (filters?.sortBy) {
      params.sortBy = filters.sortBy;
    }
    if (filters?.sortOrder) {
      params.sortOrder = filters.sortOrder;
    }

    return api.getPaginated<Testimonial>('/admin/testimonials', params);
  },

  /**
   * Get testimonial by ID
   */
  async getById(id: string): Promise<Testimonial> {
    return api.get<Testimonial>(`/admin/testimonials/${id}`);
  },

  /**
   * Get admin statistics
   */
  async getStats(): Promise<AdminTestimonialStats> {
    return api.get<AdminTestimonialStats>('/admin/testimonials/stats');
  },

  /**
   * Create new testimonial
   */
  async create(data: CreateTestimonialDto): Promise<Testimonial> {
    return api.post<Testimonial>('/admin/testimonials', data);
  },

  /**
   * Update testimonial
   */
  async update(id: string, data: UpdateTestimonialDto): Promise<Testimonial> {
    return api.put<Testimonial>(`/admin/testimonials/${id}`, data);
  },

  /**
   * Delete testimonial
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/admin/testimonials/${id}`);
  },

  /**
   * Toggle testimonial active status
   */
  async toggleActive(id: string): Promise<Testimonial> {
    return api.post<Testimonial>(`/admin/testimonials/${id}/toggle-active`, {});
  },

  /**
   * Toggle testimonial featured status
   */
  async toggleFeatured(id: string): Promise<Testimonial> {
    return api.post<Testimonial>(`/admin/testimonials/${id}/toggle-featured`, {});
  },
};

export default adminTestimonialService;
