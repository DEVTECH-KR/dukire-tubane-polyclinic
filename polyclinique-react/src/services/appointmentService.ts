/**
 * Appointment Service
 * Handles all appointment-related API calls
 */
import { api } from './api';
import { Appointment, AppointmentFormData, TimeSlot } from '../types';

// Use mock data based on environment variable
const USE_MOCK_DATA = import.meta.env.VITE_ENABLE_MOCK_DATA === 'true';

export const appointmentService = {
  /**
   * Create a new appointment request (Public)
   */
  async create(data: AppointmentFormData): Promise<Appointment> {
    if (USE_MOCK_DATA) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            id: Date.now().toString(),
            patientName: data.name,
            email: data.email,
            phone: data.phone,
            department: data.department,
            doctor: data.doctor,
            date: data.date,
            message: data.message,
            status: 'pending',
            createdAt: new Date().toISOString(),
          });
        }, 1000);
      });
    }
    
    // Transform form data to match backend DTO
    // Only include departmentId and doctorId if they have actual values
    const apiData: Record<string, unknown> = {
      patientName: data.name,
      email: data.email,
      phone: data.phone,
      date: data.date,
      message: data.message || undefined,
    };
    
    // Only add departmentId if it's a valid UUID (not empty string)
    if (data.department && data.department.trim()) {
      apiData.departmentId = data.department;
    }
    
    // Only add doctorId if it's a valid UUID (not empty string)
    if (data.doctor && data.doctor.trim()) {
      apiData.doctorId = data.doctor;
    }
    
    return api.post<Appointment>('/appointments', apiData);
  },

  /**
   * Get available time slots for a specific date and doctor
   */
  async getAvailableSlots(date: string, doctorId?: string): Promise<TimeSlot[]> {
    if (USE_MOCK_DATA) {
      const slots: TimeSlot[] = [
        { time: '08:00', isAvailable: true },
        { time: '08:30', isAvailable: true },
        { time: '09:00', isAvailable: false },
        { time: '09:30', isAvailable: true },
        { time: '10:00', isAvailable: true },
        { time: '10:30', isAvailable: false },
        { time: '11:00', isAvailable: true },
        { time: '11:30', isAvailable: true },
        { time: '14:00', isAvailable: true },
        { time: '14:30', isAvailable: true },
        { time: '15:00', isAvailable: false },
        { time: '15:30', isAvailable: true },
        { time: '16:00', isAvailable: true },
        { time: '16:30', isAvailable: true },
      ];
      return Promise.resolve(slots);
    }
    return api.get<TimeSlot[]>('/appointments/slots', { date, doctorId });
  },

  /**
   * Cancel an appointment (Public - with token)
   */
  async cancel(id: string): Promise<boolean> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(true);
    }
    await api.delete(`/appointments/${id}`);
    return true;
  },

  // ===========================================
  // Admin Operations
  // ===========================================

  /**
   * Get all appointment requests (Admin)
   */
  async getAll(params?: {
    status?: string;
    departmentId?: string;
    doctorId?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ items: Appointment[]; total: number; page: number; pageSize: number }> {
    return api.get<{ items: Appointment[]; total: number; page: number; pageSize: number }>('/admin/appointments', params);
  },

  /**
   * Get appointment by ID (Admin)
   */
  async getById(id: string): Promise<Appointment> {
    return api.get<Appointment>(`/admin/appointments/${id}`);
  },

  /**
   * Validate/Confirm an appointment (Admin)
   */
  async validate(id: string, notes?: string): Promise<Appointment> {
    return api.patch<Appointment>(`/admin/appointments/${id}/validate`, { notes });
  },

  /**
   * Reject an appointment (Admin)
   */
  async reject(id: string, reason: string): Promise<Appointment> {
    return api.patch<Appointment>(`/admin/appointments/${id}/reject`, { reason });
  },

  /**
   * Complete an appointment (Admin)
   */
  async complete(id: string, notes?: string): Promise<Appointment> {
    return api.patch<Appointment>(`/admin/appointments/${id}/complete`, { notes });
  },

  /**
   * Get appointment statistics (Admin)
   */
  async getStats(): Promise<{
    total: number;
    pending: number;
    validated: number;
    rejected: number;
    completed: number;
    todayCount: number;
  }> {
    return api.get<{
      total: number;
      pending: number;
      validated: number;
      rejected: number;
      completed: number;
      todayCount: number;
    }>('/admin/appointments/stats');
  },
};

export default appointmentService;
