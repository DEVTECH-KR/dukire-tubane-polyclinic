/**
 * News and Announcements Module Types
 * Defines all types related to news articles, announcements, and events
 */

export type NewsCategory = 
  | 'announcement'    // General announcements
  | 'event'           // Events and conferences
  | 'health_tips'     // Health tips and advice
  | 'partnership'     // Partnership news
  | 'achievement'     // Awards and achievements
  | 'service'         // New services or updates
  | 'community'       // Community outreach
  | 'press';          // Press releases

export type NewsPriority = 'high' | 'medium' | 'low';

export type NewsStatus = 'draft' | 'published' | 'archived';

export type AnnouncementType = 'info' | 'warning' | 'success' | 'urgent';

export interface NewsArticle {
  id: string;
  slug: string;
  titleFr: string;
  titleEn?: string;
  excerptFr?: string;
  excerptEn?: string;
  contentFr: string;
  contentEn?: string;
  category: NewsCategory;
  priority: NewsPriority;
  status: NewsStatus;
  featuredImage?: string;
  images?: string[];
  author?: {
    name: string;
    avatar?: string;
    role?: string;
  };
  publishedAt?: string; // ISO date
  createdAt?: string;
  updatedAt?: string;
  readTimeMinutes: number;
  featured: boolean;
  tags: string[];
  relatedArticles?: string[]; // Array of article IDs
  viewCount?: number;
}

export interface Announcement {
  id: string;
  titleFr: string;
  titleEn?: string;
  contentFr: string;
  contentEn?: string;
  type: AnnouncementType;
  icon?: string;
  startDate?: string;
  endDate?: string;
  active: boolean;
  dismissible: boolean;
  link?: {
    url: string;
    text: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface Event {
  id: string;
  slug: string;
  titleFr: string;
  titleEn?: string;
  descriptionFr: string;
  descriptionEn?: string;
  featuredImage: string;
  startDate: string;
  endDate?: string;
  location: string;
  isOnline: boolean;
  registrationRequired: boolean;
  registrationLink?: string;
  capacity?: number;
  registered?: number;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  category: NewsCategory;
  tags: string[];
}

// ==================== Admin Types ====================

export interface NewsFilterParams {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: NewsCategory;
  status?: NewsStatus;
  priority?: NewsPriority;
  featured?: boolean;
  tag?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface AnnouncementFilterParams {
  page?: number;
  pageSize?: number;
  search?: string;
  type?: AnnouncementType;
  active?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface CreateNewsArticleDto {
  titleFr: string;
  titleEn?: string;
  excerptFr?: string;
  excerptEn?: string;
  contentFr: string;
  contentEn?: string;
  category: NewsCategory;
  priority?: NewsPriority;
  status?: NewsStatus;
  featuredImage?: string;
  images?: string[];
  author?: {
    name: string;
    avatar?: string;
    role?: string;
  };
  readTimeMinutes?: number;
  featured?: boolean;
  tags?: string[];
}

export interface UpdateNewsArticleDto extends Partial<CreateNewsArticleDto> {}

export interface CreateAnnouncementDto {
  titleFr: string;
  titleEn?: string;
  contentFr: string;
  contentEn?: string;
  type?: AnnouncementType;
  icon?: string;
  startDate?: string;
  endDate?: string;
  active?: boolean;
  dismissible?: boolean;
  link?: {
    url: string;
    text: string;
  };
}

export interface UpdateAnnouncementDto extends Partial<CreateAnnouncementDto> {}

export interface AdminNewsStats {
  total: number;
  published: number;
  drafts: number;
  archived: number;
  featured: number;
  totalViews: number;
  byCategory: Record<string, number>;
  byStatus: Record<string, number>;
}

export interface AdminAnnouncementStats {
  total: number;
  active: number;
  inactive: number;
  byType: Record<string, number>;
}

// ==================== Public Types ====================

export interface NewsFilters {
  category?: NewsCategory;
  tags?: string[];
  featured?: boolean;
  startDate?: string;
  endDate?: string;
  search?: string;
}

export interface NewsListResponse {
  articles: NewsArticle[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CategoryCount {
  category: NewsCategory;
  count: number;
  labelFr: string;
  labelEn?: string;
}
