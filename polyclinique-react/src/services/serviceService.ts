import { api } from './api';
import { Service, ServiceStats } from '../types';
import { mockServices } from '../data/mockData';

// Flag to use mock data (set to false when backend is ready)
const USE_MOCK_DATA = true;

export const serviceService = {
  /**
   * Get all services
   */
  async getAll(): Promise<Service[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockServices);
    }
    const response = await api.get<Service[]>('/services');
    return response.data.data;
  },

  /**
   * Get service by ID
   */
  async getById(id: string): Promise<Service | undefined> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockServices.find(s => s.id === id));
    }
    const response = await api.get<Service>(`/services/${id}`);
    return response.data.data;
  },

  /**
   * Get featured services
   */
  async getFeatured(limit: number = 6): Promise<Service[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockServices.filter(s => s.isFeatured).slice(0, limit));
    }
    const response = await api.get<Service[]>('/services/featured', { limit });
    return response.data.data;
  },

  /**
   * Get services by category
   */
  async getByCategory(category: string): Promise<Service[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockServices.filter(s => s.category === category));
    }
    const response = await api.get<Service[]>('/services', { category });
    return response.data.data;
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
    const response = await api.get<ServiceStats>('/services/stats');
    return response.data.data;
  },
};
