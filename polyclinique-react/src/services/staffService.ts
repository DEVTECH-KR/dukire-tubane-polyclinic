import { api } from './api';
import { Staff } from '../types';
import { mockStaff } from '../data/mockData';

// Flag to use mock data (set to false when backend is ready)
const USE_MOCK_DATA = true;

export const staffService = {
  /**
   * Get all staff members
   */
  async getAll(): Promise<Staff[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockStaff);
    }
    const response = await api.get<Staff[]>('/staff');
    return response.data.data;
  },

  /**
   * Get staff member by ID
   */
  async getById(id: string): Promise<Staff | undefined> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockStaff.find(s => s.id === id));
    }
    const response = await api.get<Staff>(`/staff/${id}`);
    return response.data.data;
  },

  /**
   * Get staff by department
   */
  async getByDepartment(department: string): Promise<Staff[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockStaff.filter(s => s.department === department));
    }
    const response = await api.get<Staff[]>('/staff', { department });
    return response.data.data;
  },

  /**
   * Get featured doctors (for homepage)
   */
  async getFeatured(limit: number = 6): Promise<Staff[]> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(mockStaff.filter(s => s.isSenior).slice(0, limit));
    }
    const response = await api.get<Staff[]>('/staff/featured', { limit });
    return response.data.data;
  },

  /**
   * Search staff by name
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
    const response = await api.get<Staff[]>('/staff/search', { q: query });
    return response.data.data;
  },
};
