import { api } from './api';
import { Department, DepartmentStats } from '../types';
import { mockDepartments } from '../data/mockData';

// Flag to use mock data (set to false when backend is ready)
const USE_MOCK_DATA = true;

export const departmentService = {
  /**
   * Get all departments
   */
  async getAll(): Promise<Department[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockDepartments);
    }
    const response = await api.get<Department[]>('/departments');
    return response.data.data;
  },

  /**
   * Get department by ID
   */
  async getById(id: string): Promise<Department | undefined> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockDepartments.find(d => d.id === id));
    }
    const response = await api.get<Department>(`/departments/${id}`);
    return response.data.data;
  },

  /**
   * Get featured departments (for homepage)
   */
  async getFeatured(limit: number = 6): Promise<Department[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockDepartments.slice(0, limit));
    }
    const response = await api.get<Department[]>('/departments/featured', { limit });
    return response.data.data;
  },

  /**
   * Get department statistics
   */
  async getStats(): Promise<DepartmentStats> {
    if (USE_MOCK_DATA) {
      return Promise.resolve({
        specialists: 50,
        procedures: 5000,
      });
    }
    const response = await api.get<DepartmentStats>('/departments/stats');
    return response.data.data;
  },
};
