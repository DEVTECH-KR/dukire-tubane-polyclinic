/**
 * Admin Notification Service
 * Handles notification management for admin panel
 */
import { api } from '../api';
import { AdminNotification } from '../../types/admin';

// ===========================================
// Types
// ===========================================

export interface NotificationFilters {
  read?: boolean;
  type?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginatedNotifications {
  items: AdminNotification[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ===========================================
// Service
// ===========================================

export const notificationService = {
  /**
   * Get all notifications
   */
  async getAll(filters?: NotificationFilters): Promise<PaginatedNotifications> {
    return api.getPaginated<AdminNotification>('/admin/notifications', filters as Record<string, unknown>);
  },

  /**
   * Get unread notification count
   */
  async getUnreadCount(): Promise<{ count: number }> {
    return api.get<{ count: number }>('/admin/notifications/unread-count');
  },

  /**
   * Mark notification as read
   */
  async markAsRead(id: string): Promise<AdminNotification> {
    return api.put<AdminNotification>(`/admin/notifications/${id}/read`, {});
  },

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<{ message: string }> {
    return api.put<{ message: string }>('/admin/notifications/read-all', {});
  },

  /**
   * Delete a notification
   */
  async delete(id: string): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/admin/notifications/${id}`);
  },

  /**
   * Delete all notifications
   */
  async deleteAll(): Promise<{ message: string }> {
    return api.delete<{ message: string }>('/admin/notifications');
  },
};

export default notificationService;
