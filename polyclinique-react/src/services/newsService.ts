import api from './api';
import {
  NewsArticle,
  NewsCategory,
  NewsFilters,
  NewsListResponse,
  Announcement,
  Event,
  CategoryCount,
} from '../types';
import { mockNewsArticles, mockAnnouncements, mockEvents } from '../data/mockData';

// Set to false when backend is ready
const USE_MOCK_DATA = true;

/**
 * News Service
 * Handles all news and announcements API calls
 */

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
      
      // Sort by date (newest first), then by priority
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

    const response = await api.get<NewsListResponse>('/news', { params });
    return response.data;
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

    const response = await api.get<NewsArticle[]>('/news/featured', {
      params: { limit },
    });
    return response.data;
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

    const response = await api.get<NewsArticle[]>('/news/latest', {
      params: { limit },
    });
    return response.data;
  },

  /**
   * Get article by slug
   */
  async getArticleBySlug(slug: string): Promise<NewsArticle | null> {
    if (USE_MOCK_DATA) {
      return mockNewsArticles.find(a => a.slug === slug && a.status === 'published') || null;
    }

    const response = await api.get<NewsArticle>(`/news/${slug}`);
    return response.data;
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

    const response = await api.get<NewsArticle[]>(`/news/category/${category}`, {
      params: { limit },
    });
    return response.data;
  },

  /**
   * Get related articles
   */
  async getRelatedArticles(articleId: string, limit: number = 3): Promise<NewsArticle[]> {
    if (USE_MOCK_DATA) {
      const article = mockNewsArticles.find(a => a.id === articleId);
      if (!article) return [];

      // Find articles with same category or overlapping tags
      return mockNewsArticles
        .filter(a => 
          a.id !== articleId &&
          a.status === 'published' &&
          (a.category === article.category || 
           a.tags.some(tag => article.tags.includes(tag)))
        )
        .slice(0, limit);
    }

    const response = await api.get<NewsArticle[]>(`/news/${articleId}/related`, {
      params: { limit },
    });
    return response.data;
  },

  /**
   * Get active announcements
   */
  async getActiveAnnouncements(): Promise<Announcement[]> {
    if (USE_MOCK_DATA) {
      const now = new Date();
      return mockAnnouncements.filter(a => {
        const start = new Date(a.startDate);
        const end = new Date(a.endDate);
        return a.active && now >= start && now <= end;
      });
    }

    const response = await api.get<Announcement[]>('/announcements/active');
    return response.data;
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

    const response = await api.get<Event[]>('/events/upcoming', {
      params: { limit },
    });
    return response.data;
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

    const response = await api.get<{ events: Event[]; total: number }>('/events', { params });
    return response.data;
  },

  /**
   * Get category counts for filtering
   */
  async getCategoryCounts(): Promise<CategoryCount[]> {
    if (USE_MOCK_DATA) {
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

    const response = await api.get<CategoryCount[]>('/news/categories/counts');
    return response.data;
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

    const response = await api.get<string[]>('/news/tags');
    return response.data;
  },
};

export default newsService;
