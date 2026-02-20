/**
 * Admin Department Service
 * Handles all admin department-related API calls
 */
import { api, PaginatedResponse } from '../api';
import { Department, CreateDepartmentDto, UpdateDepartmentDto, DepartmentStats } from '../../types/department';

/**
 * Filter parameters for department queries
 */
interface DepartmentFilterParams {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
  isActive?: boolean;
  isEmergency?: boolean;
  isFeatured?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export const departmentService = {
  /**
   * Get all departments (admin - paginated)
   * Supports filtering by category, status, emergency, and search
   */
  async getAll(filters?: DepartmentFilterParams): Promise<PaginatedResponse<Department>> {
    const params: Record<string, string | number> = {
      page: filters?.page || 1,
      pageSize: filters?.pageSize || 20,
    };

    // Add search filter
    if (filters?.search) {
      params.search = filters.search;
    }

    // Add category filter
    if (filters?.category) {
      params.category = filters.category;
    }

    // Add isActive filter - convert boolean to string explicitly for query params
    if (filters?.isActive !== undefined) {
      params.isActive = filters.isActive ? 'true' : 'false';
    }

    // Add isEmergency filter - convert boolean to string explicitly
    if (filters?.isEmergency !== undefined) {
      params.isEmergency = filters.isEmergency ? 'true' : 'false';
    }

    // Add isFeatured filter - convert boolean to string explicitly
    if (filters?.isFeatured !== undefined) {
      params.isFeatured = filters.isFeatured ? 'true' : 'false';
    }

    // Add sorting
    if (filters?.sortBy) {
      params.sortBy = filters.sortBy;
    }
    if (filters?.sortOrder) {
      params.sortOrder = filters.sortOrder;
    }

    // Use getPaginated to properly handle the backend's paginated response format
    return api.getPaginated<Department>('/admin/departments', params);
  },

  /**
   * Get department by ID
   */
  async getById(id: string): Promise<Department> {
    return api.get<Department>(`/admin/departments/${id}`);
  },

  /**
   * Create a new department
   */
  async create(data: CreateDepartmentDto): Promise<Department> {
    return api.post<Department>('/admin/departments', data);
  },

  /**
   * Update a department
   */
  async update(id: string, data: UpdateDepartmentDto): Promise<Department> {
    return api.put<Department>(`/admin/departments/${id}`, data);
  },

  /**
   * Delete a department
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/admin/departments/${id}`);
  },

  /**
   * Toggle department active status
   */
  async toggleActive(id: string): Promise<Department> {
    return api.post<Department>(`/admin/departments/${id}/toggle-active`, {});
  },

  /**
   * Toggle department featured status
   */
  async toggleFeatured(id: string): Promise<Department> {
    return api.post<Department>(`/admin/departments/${id}/toggle-featured`, {});
  },

  /**
   * Get department statistics
   */
  async getStats(): Promise<DepartmentStats> {
    return api.get<DepartmentStats>('/departments/stats');
  },

  /**
   * Get all active departments (for dropdowns)
   * Uses public endpoint to get active departments only
   */
  async getActiveForDropdown(): Promise<Department[]> {
    return api.get<Department[]>('/departments');
  },
};

export default departmentService;
