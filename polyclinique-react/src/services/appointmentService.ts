import { api } from './api';
import { Appointment, AppointmentFormData, TimeSlot } from '../types';

// Flag to use mock data (set to false when backend is ready)
const USE_MOCK_DATA = true;

export const appointmentService = {
  /**
   * Create a new appointment request
   */
  async create(data: AppointmentFormData): Promise<Appointment> {
    if (USE_MOCK_DATA) {
      // Simulate API call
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
    const response = await api.post<Appointment>('/appointments', data);
    return response.data.data;
  },

  /**
   * Get available time slots for a specific date and doctor
   */
  async getAvailableSlots(date: string, doctorId?: string): Promise<TimeSlot[]> {
    if (USE_MOCK_DATA) {
      // Return mock time slots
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
    const response = await api.get<TimeSlot[]>('/appointments/slots', { date, doctorId });
    return response.data.data;
  },

  /**
   * Cancel an appointment
   */
  async cancel(id: string): Promise<boolean> {
    if (USE_MOCK_DATA) {
      return Promise.resolve(true);
    }
    const response = await api.delete<{ success: boolean }>(`/appointments/${id}`);
    return response.data.success;
  },
};
