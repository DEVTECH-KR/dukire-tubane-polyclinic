/**
 * Admin Appointment Management Service
 * Handles appointment request management for admin panel
 */
import { api } from '../api';

// ===========================================
// Types
// ===========================================

export type AppointmentStatus = 'pending' | 'validated' | 'rejected' | 'completed' | 'cancelled';

export interface AdminAppointment {
  id: string;
  patientName: string;
  email: string;
  phone: string;
  departmentId?: string;
  department?: {
    id: string;
    nameFr: string;
    nameEn?: string;
  };
  doctorId?: string;
  doctor?: {
    id: string;
    name: string;
    specialty?: string;
    specialtyFr?: string;
  };
  date: string;
  time?: string;
  message?: string;
  status: AppointmentStatus;
  notes?: string;
  processedAt?: string;
  processedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppointmentFilters {
  search?: string;
  status?: AppointmentStatus;
  departmentId?: string;
  doctorId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginatedAppointments {
  items: AdminAppointment[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AppointmentStats {
  total: number;
  pending: number;
  validated: number;
  rejected: number;
  completed: number;
  cancelled: number;
  today: number;
  thisWeek: number;
}

export interface ValidateAppointmentDto {
  notes?: string;
}

export interface RejectAppointmentDto {
  reason: string;
}

export interface CompleteAppointmentDto {
  notes?: string;
}

export interface CancelAppointmentDto {
  reason?: string;
}

// ===========================================
// Service
// ===========================================

export const adminAppointmentService = {
  /**
   * Get all appointments (paginated)
   */
  async getAll(filters?: AppointmentFilters): Promise<PaginatedAppointments> {
    // Remove 'all' status value before sending to API
    const apiFilters = { ...filters };
    if (apiFilters.status === 'all' as unknown) {
      delete apiFilters.status;
    }
    return api.getPaginated<AdminAppointment>('/admin/appointments', apiFilters as Record<string, unknown>);
  },

  /**
   * Get appointment by ID
   */
  async getById(id: string): Promise<AdminAppointment> {
    return api.get<AdminAppointment>(`/admin/appointments/${id}`);
  },

  /**
   * Get appointment statistics
   */
  async getStats(): Promise<AppointmentStats> {
    return api.get<AppointmentStats>('/admin/appointments/stats');
  },

  /**
   * Validate/Confirm an appointment
   */
  async validate(id: string, data?: ValidateAppointmentDto): Promise<AdminAppointment> {
    return api.put<AdminAppointment>(`/admin/appointments/${id}/validate`, data || {});
  },

  /**
   * Reject an appointment
   */
  async reject(id: string, data: RejectAppointmentDto): Promise<AdminAppointment> {
    return api.put<AdminAppointment>(`/admin/appointments/${id}/reject`, data);
  },

  /**
   * Complete an appointment
   */
  async complete(id: string, data?: CompleteAppointmentDto): Promise<AdminAppointment> {
    return api.put<AdminAppointment>(`/admin/appointments/${id}/complete`, data || {});
  },

  /**
   * Cancel an appointment
   */
  async cancel(id: string, data?: CancelAppointmentDto): Promise<AdminAppointment> {
    return api.put<AdminAppointment>(`/admin/appointments/${id}/cancel`, data || {});
  },

  /**
   * Delete an appointment
   */
  async delete(id: string): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/admin/appointments/${id}`);
  },
};

export default adminAppointmentService;
