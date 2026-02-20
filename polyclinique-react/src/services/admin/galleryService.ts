/**
 * Admin Gallery Service
 * Handles gallery management for admin panel
 */
import { api, PaginatedResponse } from '../api';
import { GalleryItem, CreateGalleryItemDto, UpdateGalleryItemDto, AdminGalleryStats, GalleryFilterParams } from '../../types/gallery';

// ===========================================
// Service
// ===========================================

export const adminGalleryService = {
  /**
   * Get all gallery items (admin - paginated)
   * Supports filtering by category, status, and search
   */
  async getAll(filters?: GalleryFilterParams): Promise<PaginatedResponse<GalleryItem>> {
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

    return api.getPaginated<GalleryItem>('/admin/gallery', params);
  },

  /**
   * Get gallery item by ID
   */
  async getById(id: string): Promise<GalleryItem> {
    return api.get<GalleryItem>(`/admin/gallery/${id}`);
  },

  /**
   * Get admin statistics
   */
  async getStats(): Promise<AdminGalleryStats> {
    return api.get<AdminGalleryStats>('/admin/gallery/stats');
  },

  /**
   * Create new gallery item
   */
  async create(data: CreateGalleryItemDto): Promise<GalleryItem> {
    return api.post<GalleryItem>('/admin/gallery', data);
  },

  /**
   * Update gallery item
   */
  async update(id: string, data: UpdateGalleryItemDto): Promise<GalleryItem> {
    return api.put<GalleryItem>(`/admin/gallery/${id}`, data);
  },

  /**
   * Delete gallery item
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/admin/gallery/${id}`);
  },

  /**
   * Toggle gallery item active status
   */
  async toggleActive(id: string): Promise<GalleryItem> {
    return api.post<GalleryItem>(`/admin/gallery/${id}/toggle-active`, {});
  },
};

export default adminGalleryService;
