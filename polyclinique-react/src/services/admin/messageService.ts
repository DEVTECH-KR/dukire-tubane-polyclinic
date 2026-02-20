/**
 * Admin Message Service
 * Handles contact messages management for admin panel
 */
import { api } from '../api';

// ===========================================
// Types
// ===========================================

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  type: 'general' | 'quotation';
  status: 'unread' | 'read' | 'replied';
  services?: string[];
  reply?: string;
  repliedAt?: string;
  repliedBy?: string;
  createdAt: string;
  updatedAt: string;
  // Alias for createdAt (used in frontend)
  submittedAt?: string;
}

export interface MessageFilters {
  search?: string;
  type?: 'general' | 'quotation' | 'all';
  status?: 'unread' | 'read' | 'replied' | 'all';
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedMessages {
  items: ContactMessage[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface MessageStats {
  total: number;
  unread: number;
  read: number;
  replied: number;
  quotations?: number;
}

export interface ReplyMessageDto {
  reply: string;
}

// ===========================================
// Service
// ===========================================

export const adminMessageService = {
  /**
   * Get all messages (paginated)
   */
  async getAll(filters?: MessageFilters): Promise<PaginatedMessages> {
    return api.getPaginated<ContactMessage>('/admin/messages', filters as Record<string, unknown>);
  },

  /**
   * Get message by ID (marks as read)
   */
  async getById(id: string): Promise<ContactMessage> {
    return api.get<ContactMessage>(`/admin/messages/${id}`);
  },

  /**
   * Get message statistics
   */
  async getStats(): Promise<MessageStats> {
    return api.get<MessageStats>('/admin/messages/stats');
  },

  /**
   * Mark message as read
   */
  async markAsRead(id: string): Promise<ContactMessage> {
    return api.put<ContactMessage>(`/admin/messages/${id}/read`, {});
  },

  /**
   * Reply to message
   */
  async reply(id: string, data: ReplyMessageDto): Promise<ContactMessage> {
    return api.put<ContactMessage>(`/admin/messages/${id}/reply`, data);
  },

  /**
   * Delete message
   */
  async delete(id: string): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/admin/messages/${id}`);
  },

  /**
   * Delete multiple messages
   */
  async deleteMultiple(ids: string[]): Promise<{ message: string }> {
    return api.post<{ message: string }>('/admin/messages/delete-multiple', { ids });
  },
};

export default adminMessageService;
