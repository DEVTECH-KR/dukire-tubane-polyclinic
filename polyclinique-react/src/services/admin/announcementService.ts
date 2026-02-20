/**
 * Admin Announcement Service
 * Handles announcement management for admin panel
 */
import { api, PaginatedResponse } from '../api';
import {
  Announcement,
  AnnouncementFilterParams,
  CreateAnnouncementDto,
  UpdateAnnouncementDto,
  AdminAnnouncementStats,
} from '../../types/news';

export const adminAnnouncementService = {
  /**
   * Get all announcements (admin - paginated with filters)
   */
  async getAll(filters?: AnnouncementFilterParams): Promise<PaginatedResponse<Announcement>> {
    const params: Record<string, string | number> = {
      page: filters?.page || 1,
      pageSize: filters?.pageSize || 20,
    };

    // Add search filter
    if (filters?.search) {
      params.search = filters.search;
    }

    // Add type filter
    if (filters?.type) {
      params.type = filters.type;
    }

    // Add active filter - convert boolean to string
    if (filters?.active !== undefined) {
      params.active = filters.active ? 'true' : 'false';
    }

    // Add sorting
    if (filters?.sortBy) {
      params.sortBy = filters.sortBy;
    }
    if (filters?.sortOrder) {
      params.sortOrder = filters.sortOrder;
    }

    return api.getPaginated<Announcement>('/admin/announcements', params);
  },

  /**
   * Get announcement by ID
   */
  async getById(id: string): Promise<Announcement> {
    return api.get<Announcement>(`/admin/announcements/${id}`);
  },

  /**
   * Get announcement statistics
   */
  async getStats(): Promise<AdminAnnouncementStats> {
    return api.get<AdminAnnouncementStats>('/admin/announcements/stats');
  },

  /**
   * Create new announcement
   */
  async create(data: CreateAnnouncementDto): Promise<Announcement> {
    return api.post<Announcement>('/admin/announcements', data);
  },

  /**
   * Update announcement
   */
  async update(id: string, data: UpdateAnnouncementDto): Promise<Announcement> {
    return api.put<Announcement>(`/admin/announcements/${id}`, data);
  },

  /**
   * Toggle active status
   */
  async toggleActive(id: string): Promise<Announcement> {
    return api.post<Announcement>(`/admin/announcements/${id}/toggle-active`, {});
  },

  /**
   * Delete announcement
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/admin/announcements/${id}`);
  },
};

export default adminAnnouncementService;
