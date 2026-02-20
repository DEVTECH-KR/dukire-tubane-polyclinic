/**
 * Staff/Doctors Service
 * Handles all staff-related API calls
 */
import { api } from './api';
import { Staff } from '../types';
import { mockStaff } from '../data/mockData';

// Use mock data based on environment variable
const USE_MOCK_DATA = import.meta.env.VITE_ENABLE_MOCK_DATA === 'true';

export const staffService = {
  /**
   * Get all staff members
   */
  async getAll(): Promise<Staff[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockStaff);
    }
    return api.get<Staff[]>('/staff');
  },

  /**
   * Get staff member by ID
   */
  async getById(id: string): Promise<Staff | undefined> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockStaff.find(s => s.id === id));
    }
    return api.get<Staff>(`/staff/${id}`);
  },

  /**
   * Get staff member by slug
   */
  async getBySlug(slug: string): Promise<Staff | undefined> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockStaff.find(s => s.slug === slug));
    }
    return api.get<Staff>(`/staff/slug/${slug}`);
  },

  /**
   * Get staff by department
   */
  async getByDepartment(departmentId: string): Promise<Staff[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockStaff.filter(s => s.department === departmentId));
    }
    return api.get<Staff[]>('/staff', { departmentId });
  },

  /**
   * Get featured doctors (for homepage)
   */
  async getFeatured(limit: number = 6): Promise<Staff[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockStaff.filter(s => s.isSenior).slice(0, limit));
    }
    return api.get<Staff[]>('/staff/featured', { limit });
  },

  /**
   * Search staff by name or specialty
   */
  async search(query: string): Promise<Staff[]> {
    if (USE_MOCK_DATA) {
      const lowerQuery = query.toLowerCase();
      return Promise.resolve(
        mockStaff.filter(s => 
          s.name.toLowerCase().includes(lowerQuery) ||
          s.specialty.toLowerCase().includes(lowerQuery)
        )
      );
    }
    return api.get<Staff[]>('/staff/search', { q: query });
  },

  // ===========================================
  // Admin Operations
  // ===========================================

  /**
   * Create a new doctor (Admin)
   */
  async create(data: Omit<Staff, 'id' | 'createdAt' | 'updatedAt'>): Promise<Staff> {
    return api.post<Staff>('/admin/doctors', data);
  },

  /**
   * Update a doctor (Admin)
   */
  async update(id: string, data: Partial<Staff>): Promise<Staff> {
    return api.put<Staff>(`/admin/doctors/${id}`, data);
  },

  /**
   * Delete a doctor (Admin)
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/admin/doctors/${id}`);
  },

  /**
   * Toggle doctor active status (Admin)
   */
  async toggleActive(id: string): Promise<Staff> {
    return api.patch<Staff>(`/admin/doctors/${id}/toggle-active`, {});
  },

  /**
   * Toggle featured status (Admin)
   */
  async toggleFeatured(id: string): Promise<Staff> {
    return api.patch<Staff>(`/admin/doctors/${id}/toggle-featured`, {});
  },
};

export default staffService;
