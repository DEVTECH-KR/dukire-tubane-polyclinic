/**
 * Contact Service
 * Handles all contact and newsletter-related API calls
 */
import { api } from './api';
import { ContactInfo, ContactFormData, ContactFormResponse } from '../types';
import { clinicInfo } from '../data/mockData';

// Use mock data based on environment variable
const USE_MOCK_DATA = import.meta.env.VITE_ENABLE_MOCK_DATA === 'true';

export const contactService = {
  /**
   * Get clinic contact information
   */
  async getContactInfo(): Promise<ContactInfo> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(clinicInfo);
    }
    return api.get<ContactInfo>('/settings');
  },

  /**
   * Submit contact form (Public)
   */
  async submitContactForm(data: ContactFormData): Promise<ContactFormResponse> {
    if (USE_MOCK_DATA) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            success: true,
            message: 'Votre message a été envoyé avec succès. Nous vous contacterons bientôt!',
          });
        }, 1000);
      });
    }
    // Backend returns the created message entity, we transform it to ContactFormResponse
    await api.post('/contact/submit', data);
    return {
      success: true,
      message: 'Votre message a été envoyé avec succès. Nous vous contacterons bientôt!',
    };
  },

  /**
   * Submit quotation request (Public)
   */
  async submitQuotation(data: ContactFormData & { services?: string[] }): Promise<ContactFormResponse> {
    if (USE_MOCK_DATA) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            success: true,
            message: 'Votre demande de devis a été envoyée avec succès.',
          });
        }, 1000);
      });
    }
    // Quotation is submitted as a contact message with type 'quotation'
    return api.post<ContactFormResponse>('/contact/submit', { ...data, type: 'quotation' });
  },

  /**
   * Subscribe to newsletter (Public)
   */
  async subscribeNewsletter(email: string, name?: string): Promise<{ success: boolean; message: string }> {
    if (USE_MOCK_DATA) {
      return new Promise((resolve) => {
        setTimeout(() => resolve({
          success: true,
          message: 'Vous êtes maintenant inscrit à notre newsletter!',
        }), 500);
      });
    }
    // Backend returns { message: string }, we transform to include success
    const response = await api.post<{ message: string }>('/contact/newsletter/subscribe', { email, name });
    return {
      success: true,
      message: response.message || 'Inscription réussie!',
    };
  },

  /**
   * Unsubscribe from newsletter by email (Public)
   */
  async unsubscribeNewsletter(email: string): Promise<{ success: boolean }> {
    return api.post<{ success: boolean }>('/contact/newsletter/unsubscribe', { email });
  },

  /**
   * Get subscriber info by unsubscribe token (Public)
   */
  async getUnsubscribeInfo(token: string): Promise<{ email: string; status: string }> {
    return api.get<{ email: string; status: string }>(`/contact/newsletter/unsubscribe/${token}`);
  },

  /**
   * Unsubscribe from newsletter by token (Public - from email link)
   */
  async unsubscribeByToken(token: string): Promise<{ message: string; email: string }> {
    return api.post<{ message: string; email: string }>(`/contact/newsletter/unsubscribe/${token}`, {});
  },

  // ===========================================
  // Admin Operations
  // ===========================================

  /**
   * Get all contact messages (Admin)
   */
  async getMessages(params?: {
    type?: 'general' | 'quotation';
    status?: 'unread' | 'read' | 'replied';
    page?: number;
    pageSize?: number;
  }): Promise<{ items: unknown[]; total: number }> {
    return api.get<{ items: unknown[]; total: number }>('/admin/messages', params);
  },

  /**
   * Get message by ID (Admin)
   */
  async getMessage(id: string): Promise<unknown> {
    return api.get(`/admin/messages/${id}`);
  },

  /**
   * Mark message as read (Admin)
   */
  async markAsRead(id: string): Promise<unknown> {
    return api.patch(`/admin/messages/${id}/read`, {});
  },

  /**
   * Reply to message (Admin)
   */
  async replyToMessage(id: string, reply: string): Promise<unknown> {
    return api.post(`/admin/messages/${id}/reply`, { reply });
  },

  /**
   * Delete message (Admin)
   */
  async deleteMessage(id: string): Promise<void> {
    await api.delete(`/admin/messages/${id}`);
  },

  /**
   * Get message statistics (Admin)
   */
  async getMessageStats(): Promise<{
    total: number;
    unread: number;
    quotations: number;
  }> {
    return api.get<{
      total: number;
      unread: number;
      quotations: number;
    }>('/admin/messages/stats');
  },

  // ===========================================
  // Newsletter Admin Operations
  // ===========================================

  /**
   * Get all newsletter subscribers (Admin)
   */
  async getSubscribers(params?: {
    status?: 'active' | 'unsubscribed';
    page?: number;
    pageSize?: number;
  }): Promise<{ items: unknown[]; total: number }> {
    return api.get<{ items: unknown[]; total: number }>('/admin/newsletter/subscribers', params);
  },

  /**
   * Get subscriber statistics (Admin)
   */
  async getSubscriberStats(): Promise<{
    total: number;
    active: number;
    thisMonth: number;
  }> {
    return api.get<{
      total: number;
      active: number;
      thisMonth: number;
    }>('/admin/newsletter/stats');
  },

  /**
   * Export subscribers (Admin)
   */
  async exportSubscribers(): Promise<Blob> {
    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/admin/newsletter/export`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem(import.meta.env.VITE_TOKEN_KEY || 'polyclinique_auth_token')}`,
      },
    });
    return response.blob();
  },
};

export default contactService;
