/**
 * Admin Doctor Service
 * Handles doctor/staff management for admin panel
 */
import { api, PaginatedResponse } from '../api';
import { Staff, CreateStaffDto, UpdateStaffDto, AdminStaffStats, StaffFilterParams } from '../../types/staff';

// ===========================================
// Re-export types for backward compatibility
// ===========================================

export type DoctorFilters = StaffFilterParams;
export type CreateDoctorDto = CreateStaffDto;
export type UpdateDoctorDto = UpdateStaffDto;
export type PaginatedDoctors = PaginatedResponse<Staff>;
export type DoctorStats = AdminStaffStats;

// ===========================================
// Service
// ===========================================

export const adminDoctorService = {
  /**
   * Get all doctors (admin - paginated)
   * Supports filtering by department, status, availability, and search
   */
  async getAll(filters?: StaffFilterParams): Promise<PaginatedResponse<Staff>> {
    const params: Record<string, string | number> = {
      page: filters?.page || 1,
      pageSize: filters?.pageSize || 20,
    };

    // Add search filter
    if (filters?.search) {
      params.search = filters.search;
    }

    // Add department filter
    if (filters?.departmentId) {
      params.departmentId = filters.departmentId;
    }

    // Add isActive filter - convert boolean to string explicitly for query params
    if (filters?.isActive !== undefined) {
      params.isActive = filters.isActive ? 'true' : 'false';
    }

    // Add isAvailable filter - convert boolean to string explicitly for query params
    if (filters?.isAvailable !== undefined) {
      params.isAvailable = filters.isAvailable ? 'true' : 'false';
    }

    // Add isSenior filter - convert boolean to string explicitly for query params
    if (filters?.isSenior !== undefined) {
      params.isSenior = filters.isSenior ? 'true' : 'false';
    }

    // Add sorting
    if (filters?.sortBy) {
      params.sortBy = filters.sortBy;
    }
    if (filters?.sortOrder) {
      params.sortOrder = filters.sortOrder;
    }

    return api.getPaginated<Staff>('/admin/doctors', params);
  },

  /**
   * Get doctor by ID
   */
  async getById(id: string): Promise<Staff> {
    return api.get<Staff>(`/admin/doctors/${id}`);
  },

  /**
   * Get admin statistics
   */
  async getStats(): Promise<AdminStaffStats> {
    return api.get<AdminStaffStats>('/admin/doctors/stats');
  },

  /**
   * Create new doctor
   */
  async create(data: CreateStaffDto): Promise<Staff> {
    return api.post<Staff>('/admin/doctors', data);
  },

  /**
   * Update doctor
   */
  async update(id: string, data: UpdateStaffDto): Promise<Staff> {
    return api.put<Staff>(`/admin/doctors/${id}`, data);
  },

  /**
   * Delete doctor
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/admin/doctors/${id}`);
  },

  /**
   * Toggle doctor active status
   */
  async toggleActive(id: string): Promise<Staff> {
    return api.post<Staff>(`/admin/doctors/${id}/toggle-active`, {});
  },

  /**
   * Toggle doctor availability status
   */
  async toggleAvailable(id: string): Promise<Staff> {
    return api.post<Staff>(`/admin/doctors/${id}/toggle-available`, {});
  },
};

export default adminDoctorService;
