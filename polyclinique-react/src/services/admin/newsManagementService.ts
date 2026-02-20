/**
 * Admin News Management Service
 * Handles news articles management for admin panel
 */
import { api, PaginatedResponse } from '../api';
import {
  NewsArticle,
  NewsFilterParams,
  CreateNewsArticleDto,
  UpdateNewsArticleDto,
  AdminNewsStats,
} from '../../types/news';

// Re-export types for backward compatibility
export type NewsFilters = NewsFilterParams;
export type CreateNewsDto = CreateNewsArticleDto;
export type UpdateNewsDto = UpdateNewsArticleDto;
export type PaginatedNews = PaginatedResponse<NewsArticle>;
export type NewsStats = AdminNewsStats;

export const adminNewsService = {
  /**
   * Get all articles (admin - paginated with filters)
   */
  async getAll(filters?: NewsFilterParams): Promise<PaginatedResponse<NewsArticle>> {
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

    // Add status filter
    if (filters?.status) {
      params.status = filters.status;
    }

    // Add priority filter
    if (filters?.priority) {
      params.priority = filters.priority;
    }

    // Add featured filter - convert boolean to string
    if (filters?.featured !== undefined) {
      params.featured = filters.featured ? 'true' : 'false';
    }

    // Add tag filter
    if (filters?.tag) {
      params.tag = filters.tag;
    }

    // Add sorting
    if (filters?.sortBy) {
      params.sortBy = filters.sortBy;
    }
    if (filters?.sortOrder) {
      params.sortOrder = filters.sortOrder;
    }

    return api.getPaginated<NewsArticle>('/admin/news', params);
  },

  /**
   * Get article by ID
   */
  async getById(id: string): Promise<NewsArticle> {
    return api.get<NewsArticle>(`/admin/news/${id}`);
  },

  /**
   * Get news statistics
   */
  async getStats(): Promise<AdminNewsStats> {
    return api.get<AdminNewsStats>('/admin/news/stats');
  },

  /**
   * Create new article
   */
  async create(data: CreateNewsArticleDto): Promise<NewsArticle> {
    return api.post<NewsArticle>('/admin/news', data);
  },

  /**
   * Update article
   */
  async update(id: string, data: UpdateNewsArticleDto): Promise<NewsArticle> {
    return api.put<NewsArticle>(`/admin/news/${id}`, data);
  },

  /**
   * Publish article
   */
  async publish(id: string): Promise<NewsArticle> {
    return api.post<NewsArticle>(`/admin/news/${id}/publish`, {});
  },

  /**
   * Unpublish article
   */
  async unpublish(id: string): Promise<NewsArticle> {
    return api.post<NewsArticle>(`/admin/news/${id}/unpublish`, {});
  },

  /**
   * Archive article
   */
  async archive(id: string): Promise<NewsArticle> {
    return api.post<NewsArticle>(`/admin/news/${id}/archive`, {});
  },

  /**
   * Toggle featured status
   */
  async toggleFeatured(id: string): Promise<NewsArticle> {
    return api.post<NewsArticle>(`/admin/news/${id}/toggle-featured`, {});
  },

  /**
   * Delete article
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/admin/news/${id}`);
  },
};

export default adminNewsService;
