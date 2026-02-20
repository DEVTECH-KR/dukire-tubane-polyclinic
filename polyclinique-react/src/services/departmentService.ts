/**
 * Department Service
 * Handles all department-related API calls
 */
import { api } from './api';
import { Department, DepartmentStats } from '../types';
import { mockDepartments } from '../data/mockData';

// Use mock data based on environment variable
const USE_MOCK_DATA = import.meta.env.VITE_ENABLE_MOCK_DATA === 'true';

export const departmentService = {
  /**
   * Get all departments
   */
  async getAll(): Promise<Department[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockDepartments);
    }
    return api.get<Department[]>('/departments');
  },

  /**
   * Get department by ID
   */
  async getById(id: string): Promise<Department | undefined> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockDepartments.find(d => d.id === id));
    }
    return api.get<Department>(`/departments/${id}`);
  },

  /**
   * Get department by slug
   */
  async getBySlug(slug: string): Promise<Department | undefined> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockDepartments.find(d => d.slug === slug));
    }
    return api.get<Department>(`/departments/slug/${slug}`);
  },

  /**
   * Get featured departments (for homepage)
   */
  async getFeatured(limit: number = 6): Promise<Department[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockDepartments.slice(0, limit));
    }
    return api.get<Department[]>('/departments/featured', { limit });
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
    return api.get<DepartmentStats>('/departments/stats');
  },

  // ===========================================
  // Admin Operations
  // ===========================================

  /**
   * Create a new department (Admin)
   */
  async create(data: Omit<Department, 'id' | 'createdAt' | 'updatedAt'>): Promise<Department> {
    return api.post<Department>('/admin/departments', data);
  },

  /**
   * Update a department (Admin)
   */
  async update(id: string, data: Partial<Department>): Promise<Department> {
    return api.put<Department>(`/admin/departments/${id}`, data);
  },

  /**
   * Delete a department (Admin)
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/admin/departments/${id}`);
  },

  /**
   * Toggle department active status (Admin)
   */
  async toggleActive(id: string): Promise<Department> {
    return api.patch<Department>(`/admin/departments/${id}/toggle-active`, {});
  },
};

export default departmentService;
