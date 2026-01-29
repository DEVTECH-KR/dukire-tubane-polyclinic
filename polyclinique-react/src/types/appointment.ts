export interface Appointment {
  id?: string;
  patientName: string;
  email: string;
  phone: string;
  department: string;
  doctor?: string;
  date: string;
  time?: string;
  message?: string;
  status?: AppointmentStatus;
  createdAt?: string;
}

export type AppointmentStatus = 
  | 'pending'
  | 'confirmed'
  | 'cancelled'
  | 'completed';

export interface AppointmentFormData {
  name: string;
  email: string;
  phone: string;
  department: string;
  doctor: string;
  date: string;
  message?: string;
}

export interface TimeSlot {
  time: string;
  isAvailable: boolean;
}
