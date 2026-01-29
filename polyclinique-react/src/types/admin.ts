/**
 * Admin Types - Backend-ready type definitions
 */

// User & Authentication
export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  role: AdminRole;
  permissions: Permission[];
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export type AdminRole = 'super_admin' | 'admin' | 'manager' | 'editor' | 'viewer';

export type Permission =
  | 'dashboard.view'
  | 'users.view' | 'users.create' | 'users.edit' | 'users.delete'
  | 'doctors.view' | 'doctors.create' | 'doctors.edit' | 'doctors.delete'
  | 'appointments.view' | 'appointments.create' | 'appointments.edit' | 'appointments.delete'
  | 'news.view' | 'news.create' | 'news.edit' | 'news.delete'
  | 'partners.view' | 'partners.create' | 'partners.edit' | 'partners.delete'
  | 'gallery.view' | 'gallery.create' | 'gallery.edit' | 'gallery.delete'
  | 'testimonials.view' | 'testimonials.create' | 'testimonials.edit' | 'testimonials.delete'
  | 'settings.view' | 'settings.edit'
  | 'system.view' | 'system.manage';

export interface RolePermissions {
  role: AdminRole;
  label: string;
  description: string;
  permissions: Permission[];
}

// Dashboard Stats
export interface DashboardStats {
  totalPatients: number;
  totalAppointments: number;
  totalDoctors: number;
  totalRevenue: number;
  appointmentsToday: number;
  pendingAppointments: number;
  newPatientsThisMonth: number;
  satisfactionRate: number;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string;
    fill?: boolean;
  }[];
}

export interface RecentActivity {
  id: string;
  type: 'appointment' | 'user' | 'content' | 'system';
  action: string;
  description: string;
  user?: string;
  timestamp: string;
  icon: string;
  color: string;
}

// Appointments
export interface AdminAppointment {
  id: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  doctorId: string;
  doctorName: string;
  departmentId: string;
  departmentName: string;
  date: string;
  time: string;
  status: AdminAppointmentStatus;
  type: 'first_visit' | 'follow_up' | 'routine' | 'emergency';
  reason: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type AdminAppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';

// Content Management
export interface ContentItem {
  id: string;
  title: string;
  status: 'draft' | 'published' | 'archived';
  author: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

// Audit Log
export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
}

// Notification
export interface AdminNotification {
  id: string;
  type: 'info' | 'warning' | 'success' | 'error';
  title: string;
  message: string;
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

// Settings
export interface SystemSettings {
  general: {
    clinicName: string;
    tagline: string;
    description: string;
    logo?: string;
    favicon?: string;
  };
  contact: {
    email: string[];
    phone: string[];
    address: string;
    city: string;
    country: string;
    emergencyPhone: string;
  };
  workingHours: {
    weekdays: string;
    saturday: string;
    sunday: string;
  };
  social: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
    whatsapp?: string;
  };
  appointments: {
    slotDuration: number;
    advanceBookingDays: number;
    cancellationPolicy: string;
    reminderBeforeHours: number;
  };
  notifications: {
    emailEnabled: boolean;
    smsEnabled: boolean;
    appointmentReminders: boolean;
    marketingEmails: boolean;
  };
}

// Table/List Types
export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  render?: (value: unknown, row: T) => React.ReactNode;
  width?: string;
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

export interface FilterOption {
  label: string;
  value: string;
}

export interface SortConfig {
  key: string;
  direction: 'asc' | 'desc';
}

// API Response Types (Backend-ready)
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationInfo;
}

// Menu/Navigation
export interface AdminMenuItem {
  id: string;
  label: string;
  icon: string;
  path?: string;
  permission?: Permission;
  children?: AdminMenuItem[];
  badge?: {
    count: number;
    color: string;
  };
}
