/**
 * Admin User Service
 * Handles all user management API calls for admin panel
 */
import { api } from '../api';
import { AdminUser } from '../../types/admin';

// ===========================================
// Types
// ===========================================

export interface UserFilters {
  search?: string;
  role?: string;
  status?: 'active' | 'inactive' | 'all';
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface UserStats {
  total: number;
  active: number;
  byRole: Record<string, number>;
}

export interface CreateUserDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: string;
  permissions?: string[];
  avatar?: string;
}

export interface UpdateUserDto {
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
  permissions?: string[];
  isActive?: boolean;
  avatar?: string;
  phone?: string;
}

export interface UpdateProfileDto {
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatar?: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface PaginatedUsers {
  items: AdminUser[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ===========================================
// Service
// ===========================================

export const adminUserService = {
  /**
   * Get current user profile
   */
  async getProfile(): Promise<AdminUser> {
    return api.get<AdminUser>('/admin/users/profile');
  },

  /**
   * Update current user profile
   */
  async updateProfile(data: UpdateProfileDto): Promise<AdminUser> {
    return api.put<AdminUser>('/admin/users/profile', data);
  },

  /**
   * Change current user password
   */
  async changePassword(data: ChangePasswordDto): Promise<{ message: string }> {
    return api.put<{ message: string }>('/admin/users/profile/password', data);
  },

  /**
   * Get all admin users (paginated)
   */
  async getAll(filters?: UserFilters): Promise<PaginatedUsers> {
    return api.getPaginated<AdminUser>('/admin/users', filters as Record<string, unknown>);
  },

  /**
   * Get user statistics
   */
  async getStats(): Promise<UserStats> {
    return api.get<UserStats>('/admin/users/stats');
  },

  /**
   * Get user by ID
   */
  async getById(id: string): Promise<AdminUser> {
    return api.get<AdminUser>(`/admin/users/${id}`);
  },

  /**
   * Create new admin user
   */
  async create(data: CreateUserDto): Promise<AdminUser> {
    return api.post<AdminUser>('/admin/users', data);
  },

  /**
   * Update admin user
   */
  async update(id: string, data: UpdateUserDto): Promise<AdminUser> {
    return api.put<AdminUser>(`/admin/users/${id}`, data);
  },

  /**
   * Delete admin user
   */
  async delete(id: string): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/admin/users/${id}`);
  },

  /**
   * Toggle user active status
   * Note: Backend uses POST for this endpoint
   */
  async toggleActive(id: string): Promise<AdminUser> {
    return api.post<AdminUser>(`/admin/users/${id}/toggle-active`, {});
  },

  /**
   * Unlock a locked user account
   * Clears login rate limiting to allow the user to attempt login again
   */
  async unlockAccount(id: string): Promise<{ message: string }> {
    return api.post<{ message: string }>(`/admin/users/${id}/unlock`, {});
  },
};

export default adminUserService;
