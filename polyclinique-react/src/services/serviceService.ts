/**
 * Medical Services Service
 * Handles all service-related API calls
 */
import { api } from './api';
import { Service, ServiceStats } from '../types';
import { mockServices } from '../data/mockData';

// Use mock data based on environment variable
const USE_MOCK_DATA = import.meta.env.VITE_ENABLE_MOCK_DATA === 'true';

export const serviceService = {
  /**
   * Get all services
   */
  async getAll(): Promise<Service[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockServices);
    }
    return api.get<Service[]>('/services');
  },

  /**
   * Get service by ID
   */
  async getById(id: string): Promise<Service | undefined> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockServices.find(s => s.id === id));
    }
    return api.get<Service>(`/services/${id}`);
  },

  /**
   * Get service by slug
   */
  async getBySlug(slug: string): Promise<Service | undefined> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockServices.find(s => s.slug === slug));
    }
    return api.get<Service>(`/services/slug/${slug}`);
  },

  /**
   * Get featured services
   */
  async getFeatured(limit: number = 6): Promise<Service[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockServices.filter(s => s.isFeatured).slice(0, limit));
    }
    return api.get<Service[]>('/services/featured', { limit });
  },

  /**
   * Get services by category
   */
  async getByCategory(category: string): Promise<Service[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockServices.filter(s => s.category === category));
    }
    return api.get<Service[]>('/services', { category });
  },

  /**
   * Get service statistics
   */
  async getStats(): Promise<ServiceStats> {
    if (USE_MOCK_DATA) {
      return Promise.resolve({
        patientsServed: 15000,
        medicalExperts: 50,
        specializations: 13,
        hoursService: 24,
      });
    }
    return api.get<ServiceStats>('/services/stats');
  },

  /**
   * Get service categories
   */
  async getCategories(): Promise<{ category: string; count: number; label: string }[]> {
    if (USE_MOCK_DATA) {
      const categoryLabels: Record<string, string> = {
        'primary-care': 'Soins Primaires',
        'specialty': 'Spécialités',
        'diagnostics': 'Diagnostics',
        'emergency': 'Urgences',
        'maternal': 'Maternité',
        'prevention': 'Prévention',
        'support': 'Support',
      };

      const counts = mockServices.reduce((acc, service) => {
        acc[service.category] = (acc[service.category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return Object.entries(counts).map(([category, count]) => ({
        category,
        count,
        label: categoryLabels[category] || category,
      }));
    }
    return api.get<{ category: string; count: number; label: string }[]>('/services/categories');
  },

  // ===========================================
  // Admin Operations
  // ===========================================

  /**
   * Create a service (Admin)
   */
  async create(data: Omit<Service, 'id' | 'createdAt' | 'updatedAt'>): Promise<Service> {
    return api.post<Service>('/admin/services', data);
  },

  /**
   * Update a service (Admin)
   */
  async update(id: string, data: Partial<Service>): Promise<Service> {
    return api.put<Service>(`/admin/services/${id}`, data);
  },

  /**
   * Delete a service (Admin)
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/admin/services/${id}`);
  },

  /**
   * Toggle service active status (Admin)
   */
  async toggleActive(id: string): Promise<Service> {
    return api.patch<Service>(`/admin/services/${id}/toggle-active`, {});
  },

  /**
   * Toggle featured status (Admin)
   */
  async toggleFeatured(id: string): Promise<Service> {
    return api.patch<Service>(`/admin/services/${id}/toggle-featured`, {});
  },
};

export default serviceService;
