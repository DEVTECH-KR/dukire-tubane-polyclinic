import { api } from './api';
import { ContactInfo, ContactFormData, ContactFormResponse } from '../types';
import { clinicInfo } from '../data/mockData';

// Flag to use mock data (set to false when backend is ready)
const USE_MOCK_DATA = true;

export const contactService = {
  /**
   * Get clinic contact information
   */
  async getContactInfo(): Promise<ContactInfo> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(clinicInfo);
    }
    const response = await api.get<ContactInfo>('/contact/info');
    return response.data.data;
  },

  /**
   * Submit contact form
   */
  async submitContactForm(data: ContactFormData): Promise<ContactFormResponse> {
    if (USE_MOCK_DATA) {
      // Simulate API call
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            success: true,
            message: 'Votre message a été envoyé avec succès. Nous vous contacterons bientôt!',
          });
        }, 1000);
      });
    }
    const response = await api.post<ContactFormResponse>('/contact/submit', data);
    return response.data.data;
  },

  /**
   * Subscribe to newsletter
   */
  async subscribeNewsletter(email: string): Promise<boolean> {
    if (USE_MOCK_DATA) {
      return new Promise((resolve) => {
        setTimeout(() => resolve(true), 500);
      });
    }
    const response = await api.post<{ success: boolean }>('/newsletter/subscribe', { email });
    return response.data.success;
  },
};
