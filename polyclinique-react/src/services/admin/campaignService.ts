/**
 * Admin Campaign Service
 * Handles newsletter campaign management for admin panel
 */
import { api } from '../api';

// ===========================================
// Types
// ===========================================

export type CampaignStatus = 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';

export interface NewsletterCampaign {
  id: string;
  subject: string;
  previewText?: string;
  content: string;
  status: CampaignStatus;
  scheduledAt?: string;
  sentAt?: string;
  recipientsCount: number;
  sentCount: number;
  failedCount: number;
  openCount: number;
  clickCount: number;
  createdById?: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  sentById?: string;
  sentBy?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CampaignFilters {
  status?: CampaignStatus;
  page?: number;
  pageSize?: number;
}

export interface PaginatedCampaigns {
  items: NewsletterCampaign[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CampaignStats {
  total: number;
  draft: number;
  scheduled: number;
  sent: number;
  totalSent: number;
  totalOpened: number;
}

export interface CreateCampaignDto {
  subject: string;
  previewText?: string;
  content: string;
  scheduledAt?: string;
}

export interface UpdateCampaignDto {
  subject?: string;
  previewText?: string;
  content?: string;
  scheduledAt?: string;
}

export interface SendCampaignDto {
  sendToAll?: boolean;
  subscriberIds?: string[];
}

export interface CampaignRecipient {
  id: string;
  email: string;
  name: string | null;
}

export interface CampaignRecipientsResponse {
  subscribers: CampaignRecipient[];
  total: number;
}

// ===========================================
// Service
// ===========================================

export const adminCampaignService = {
  /**
   * Get all campaigns (paginated)
   */
  async getAll(filters?: CampaignFilters): Promise<PaginatedCampaigns> {
    return api.getPaginated<NewsletterCampaign>('/admin/campaigns', filters as Record<string, unknown>);
  },

  /**
   * Get campaign by ID
   */
  async getById(id: string): Promise<NewsletterCampaign> {
    return api.get<NewsletterCampaign>(`/admin/campaigns/${id}`);
  },

  /**
   * Get campaign statistics
   */
  async getStats(): Promise<CampaignStats> {
    return api.get<CampaignStats>('/admin/campaigns/stats');
  },

  /**
   * Create a new campaign
   */
  async create(data: CreateCampaignDto): Promise<NewsletterCampaign> {
    return api.post<NewsletterCampaign>('/admin/campaigns', data);
  },

  /**
   * Update a campaign
   */
  async update(id: string, data: UpdateCampaignDto): Promise<NewsletterCampaign> {
    return api.put<NewsletterCampaign>(`/admin/campaigns/${id}`, data);
  },

  /**
   * Delete a campaign
   */
  async delete(id: string): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/admin/campaigns/${id}`);
  },

  /**
   * Duplicate a campaign
   */
  async duplicate(id: string): Promise<NewsletterCampaign> {
    return api.post<NewsletterCampaign>(`/admin/campaigns/${id}/duplicate`, {});
  },

  /**
   * Get available recipients for a campaign
   */
  async getRecipients(id: string): Promise<CampaignRecipientsResponse> {
    return api.get<CampaignRecipientsResponse>(`/admin/campaigns/${id}/recipients`);
  },

  /**
   * Send a campaign to selected or all subscribers
   */
  async send(id: string, data?: SendCampaignDto): Promise<NewsletterCampaign> {
    return api.post<NewsletterCampaign>(`/admin/campaigns/${id}/send`, data || { sendToAll: true });
  },

  /**
   * Send a test email
   */
  async sendTest(id: string, email: string): Promise<{ success: boolean }> {
    return api.post<{ success: boolean }>(`/admin/campaigns/${id}/test`, { email });
  },
};

export default adminCampaignService;
