/**
 * News Service
 * Handles all news and announcements API calls
 */
import { api } from './api';
import {
  NewsArticle,
  NewsCategory,
  NewsListResponse,
  Announcement,
  Event,
  CategoryCount,
} from '../types';
import { mockNewsArticles, mockAnnouncements, mockEvents } from '../data/mockData';

// Use mock data based on environment variable
const USE_MOCK_DATA = import.meta.env.VITE_ENABLE_MOCK_DATA === 'true';

export const newsService = {
  /**
   * Get all news articles with filtering and pagination
   */
  async getArticles(params?: {
    category?: NewsCategory;
    featured?: boolean;
    tags?: string[];
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<NewsListResponse> {
    if (USE_MOCK_DATA) {
      let filtered = [...mockNewsArticles].filter(a => a.status === 'published');
      
      if (params?.category) {
        filtered = filtered.filter(a => a.category === params.category);
      }
      if (params?.featured) {
        filtered = filtered.filter(a => a.featured);
      }
      if (params?.tags && params.tags.length > 0) {
        filtered = filtered.filter(a => 
          params.tags!.some(tag => a.tags.includes(tag))
        );
      }
      if (params?.search) {
        const searchLower = params.search.toLowerCase();
        filtered = filtered.filter(a =>
          a.titleFr.toLowerCase().includes(searchLower) ||
          a.excerptFr.toLowerCase().includes(searchLower) ||
          a.contentFr.toLowerCase().includes(searchLower)
        );
      }
      
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      filtered.sort((a, b) => {
        const dateDiff = new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
        if (dateDiff !== 0) return dateDiff;
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      });
      
      const page = params?.page || 1;
      const pageSize = params?.pageSize || 9;
      const start = (page - 1) * pageSize;
      const paginatedArticles = filtered.slice(start, start + pageSize);
      
      return {
        articles: paginatedArticles,
        total: filtered.length,
        page,
        pageSize,
      };
    }

    // Build query params, only including defined values
    const queryParams: Record<string, unknown> = {};
    
    if (params?.page) queryParams.page = params.page;
    if (params?.pageSize) queryParams.pageSize = params.pageSize;
    if (params?.category) queryParams.category = params.category;
    if (params?.search) queryParams.search = params.search;
    if (params?.featured !== undefined) queryParams.featured = params.featured;
    
    // Backend expects 'tag' as single string, not 'tags' array
    if (params?.tags && params.tags.length > 0) {
      queryParams.tag = params.tags[0];
    }

    // Use getPaginated which properly handles the backend's response format
    // Backend transforms { items, total, ... } to { data: items, meta: { total, ... } }
    const response = await api.getPaginated<NewsArticle>('/news', queryParams);
    
    return {
      articles: response.items || [],
      total: response.total || 0,
      page: response.page || 1,
      pageSize: response.pageSize || 9,
    };
  },

  /**
   * Get featured articles for homepage
   */
  async getFeaturedArticles(limit: number = 3): Promise<NewsArticle[]> {
    if (USE_MOCK_DATA) {
      return mockNewsArticles
        .filter(a => a.featured && a.status === 'published')
        .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
        .slice(0, limit);
    }
    return api.get<NewsArticle[]>('/news/featured', { limit });
  },

  /**
   * Get latest articles
   */
  async getLatestArticles(limit: number = 6): Promise<NewsArticle[]> {
    if (USE_MOCK_DATA) {
      return mockNewsArticles
        .filter(a => a.status === 'published')
        .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
        .slice(0, limit);
    }
    return api.get<NewsArticle[]>('/news/latest', { limit });
  },

  /**
   * Get article by slug
   */
  async getArticleBySlug(slug: string): Promise<NewsArticle | null> {
    if (USE_MOCK_DATA) {
      return mockNewsArticles.find(a => a.slug === slug && a.status === 'published') || null;
    }
    return api.get<NewsArticle>(`/news/${slug}`);
  },

  /**
   * Get articles by category
   */
  async getArticlesByCategory(category: NewsCategory, limit?: number): Promise<NewsArticle[]> {
    if (USE_MOCK_DATA) {
      let articles = mockNewsArticles.filter(
        a => a.category === category && a.status === 'published'
      );
      if (limit) {
        articles = articles.slice(0, limit);
      }
      return articles;
    }
    return api.get<NewsArticle[]>(`/news/category/${category}`, { limit });
  },

  /**
   * Get related articles
   */
  async getRelatedArticles(articleId: string, limit: number = 3): Promise<NewsArticle[]> {
    if (USE_MOCK_DATA) {
      const article = mockNewsArticles.find(a => a.id === articleId);
      if (!article) return [];

      return mockNewsArticles
        .filter(a => 
          a.id !== articleId &&
          a.status === 'published' &&
          (a.category === article.category || 
           a.tags.some(tag => article.tags.includes(tag)))
        )
        .slice(0, limit);
    }
    return api.get<NewsArticle[]>(`/news/${articleId}/related`, { limit });
  },

  /**
   * Get active announcements
   */
  async getActiveAnnouncements(): Promise<Announcement[]> {
    if (USE_MOCK_DATA) {
      const now = new Date();
      return mockAnnouncements.filter(a => {
        const start = a.startDate ? new Date(a.startDate) : null;
        const end = a.endDate ? new Date(a.endDate) : null;
        if (start && end) {
          return a.active && now >= start && now <= end;
        }
        if (start) {
          return a.active && now >= start;
        }
        if (end) {
          return a.active && now <= end;
        }
        return a.active;
      });
    }
    return api.get<Announcement[]>('/announcements/active');
  },

  /**
   * Get announcement by ID
   */
  async getAnnouncementById(id: string): Promise<Announcement | null> {
    if (USE_MOCK_DATA) {
      return mockAnnouncements.find(a => a.id === id) || null;
    }
    return api.get<Announcement>(`/announcements/${id}`);
  },

  /**
   * Get upcoming events
   */
  async getUpcomingEvents(limit: number = 5): Promise<Event[]> {
    if (USE_MOCK_DATA) {
      return mockEvents
        .filter(e => e.status === 'upcoming' || e.status === 'ongoing')
        .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
        .slice(0, limit);
    }
    return api.get<Event[]>('/events/upcoming', { limit });
  },

  /**
   * Get all events
   */
  async getEvents(params?: {
    status?: Event['status'];
    category?: NewsCategory;
    page?: number;
    pageSize?: number;
  }): Promise<{ events: Event[]; total: number }> {
    if (USE_MOCK_DATA) {
      let filtered = [...mockEvents];
      
      if (params?.status) {
        filtered = filtered.filter(e => e.status === params.status);
      }
      if (params?.category) {
        filtered = filtered.filter(e => e.category === params.category);
      }
      
      const page = params?.page || 1;
      const pageSize = params?.pageSize || 10;
      const start = (page - 1) * pageSize;
      
      return {
        events: filtered.slice(start, start + pageSize),
        total: filtered.length,
      };
    }
    return api.get<{ events: Event[]; total: number }>('/events', params);
  },

  /**
   * Get category counts for filtering
   */
  async getCategoryCounts(): Promise<CategoryCount[]> {
    const categoryLabels: Record<NewsCategory, string> = {
      announcement: 'Annonces',
      event: 'Événements',
      health_tips: 'Conseils Santé',
      partnership: 'Partenariats',
      achievement: 'Réalisations',
      service: 'Services',
      community: 'Communauté',
      press: 'Presse',
    };

    if (USE_MOCK_DATA) {
      const counts = mockNewsArticles
        .filter(a => a.status === 'published')
        .reduce((acc, article) => {
          acc[article.category] = (acc[article.category] || 0) + 1;
          return acc;
        }, {} as Record<NewsCategory, number>);

      return Object.entries(counts).map(([category, count]) => ({
        category: category as NewsCategory,
        count,
        labelFr: categoryLabels[category as NewsCategory],
      }));
    }

    // Backend returns { category, count } without labelFr, so we need to add it
    const response = await api.get<{ category: NewsCategory; count: number }[]>('/news/categories/counts');
    
    return (response || []).map(item => ({
      category: item.category,
      count: typeof item.count === 'string' ? parseInt(item.count, 10) : item.count,
      labelFr: categoryLabels[item.category] || item.category,
    }));
  },

  /**
   * Get all unique tags
   */
  async getAllTags(): Promise<string[]> {
    if (USE_MOCK_DATA) {
      const tags = new Set<string>();
      mockNewsArticles
        .filter(a => a.status === 'published')
        .forEach(a => a.tags.forEach(tag => tags.add(tag)));
      return Array.from(tags).sort();
    }
    return api.get<string[]>('/news/tags');
  },

  // ===========================================
  // Admin Operations
  // ===========================================

  /**
   * Create a news article (Admin)
   */
  async create(data: Omit<NewsArticle, 'id' | 'createdAt' | 'updatedAt'>): Promise<NewsArticle> {
    return api.post<NewsArticle>('/admin/news', data);
  },

  /**
   * Update a news article (Admin)
   */
  async update(id: string, data: Partial<NewsArticle>): Promise<NewsArticle> {
    return api.put<NewsArticle>(`/admin/news/${id}`, data);
  },

  /**
   * Delete a news article (Admin)
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/admin/news/${id}`);
  },

  /**
   * Publish an article (Admin)
   */
  async publish(id: string): Promise<NewsArticle> {
    return api.patch<NewsArticle>(`/admin/news/${id}/publish`, {});
  },

  /**
   * Unpublish an article (Admin)
   */
  async unpublish(id: string): Promise<NewsArticle> {
    return api.patch<NewsArticle>(`/admin/news/${id}/unpublish`, {});
  },

  // ===========================================
  // Announcements Admin Operations
  // ===========================================

  /**
   * Get all announcements (Admin)
   */
  async getAllAnnouncements(): Promise<Announcement[]> {
    if (USE_MOCK_DATA) {
      return mockAnnouncements;
    }
    return api.get<Announcement[]>('/admin/announcements');
  },

  /**
   * Create an announcement (Admin)
   */
  async createAnnouncement(data: Omit<Announcement, 'id' | 'createdAt' | 'updatedAt'>): Promise<Announcement> {
    return api.post<Announcement>('/admin/announcements', data);
  },

  /**
   * Update an announcement (Admin)
   */
  async updateAnnouncement(id: string, data: Partial<Announcement>): Promise<Announcement> {
    return api.put<Announcement>(`/admin/announcements/${id}`, data);
  },

  /**
   * Delete an announcement (Admin)
   */
  async deleteAnnouncement(id: string): Promise<void> {
    await api.delete(`/admin/announcements/${id}`);
  },
};

export default newsService;
