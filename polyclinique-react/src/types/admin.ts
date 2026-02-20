/**
 * Admin Types - Backend-ready type definitions
 */

// User & Authentication
export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  role: AdminRole;
  permissions: Permission[];
  isActive: boolean;
  twoFactorEnabled?: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export type AdminRole = 'super_admin' | 'admin' | 'manager' | 'editor' | 'viewer';

export type Permission =
  // Dashboard
  | 'dashboard.view'
  // Users
  | 'users.view' | 'users.create' | 'users.edit' | 'users.delete'
  // Doctors
  | 'doctors.view' | 'doctors.create' | 'doctors.edit' | 'doctors.delete'
  // Services
  | 'services.view' | 'services.create' | 'services.edit' | 'services.delete'
  // Appointments
  | 'appointments.view' | 'appointments.create' | 'appointments.edit' | 'appointments.delete'
  // Messages
  | 'messages.view' | 'messages.reply' | 'messages.delete'
  // News
  | 'news.view' | 'news.create' | 'news.edit' | 'news.delete'
  // Partners
  | 'partners.view' | 'partners.create' | 'partners.edit' | 'partners.delete'
  // Gallery
  | 'gallery.view' | 'gallery.create' | 'gallery.edit' | 'gallery.delete'
  // Testimonials
  | 'testimonials.view' | 'testimonials.create' | 'testimonials.edit' | 'testimonials.delete'
  // Newsletter
  | 'newsletter.view' | 'newsletter.send' | 'newsletter.manage'
  // FAQ
  | 'faq.view' | 'faq.create' | 'faq.edit' | 'faq.delete'
  // Announcements
  | 'announcements.view' | 'announcements.create' | 'announcements.edit' | 'announcements.delete'
  // Settings & System
  | 'settings.view' | 'settings.edit'
  | 'system.view' | 'system.manage';

/**
 * Role-Permission mapping for easier management
 */
export interface RolePermissions {
  role: AdminRole;
  label: string;
  description: string;
  permissions: Permission[];
}

/**
 * Default permissions for each role
 * Super Admin has all permissions (handled in code, not listed here)
 */
export const DEFAULT_ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  super_admin: [], // Has all permissions - handled in hasPermission logic
  admin: [
    'dashboard.view',
    'users.view', 'users.create', 'users.edit',
    'doctors.view', 'doctors.create', 'doctors.edit', 'doctors.delete',
    'services.view', 'services.create', 'services.edit', 'services.delete',
    'appointments.view', 'appointments.create', 'appointments.edit', 'appointments.delete',
    'messages.view', 'messages.reply', 'messages.delete',
    'news.view', 'news.create', 'news.edit', 'news.delete',
    'partners.view', 'partners.create', 'partners.edit', 'partners.delete',
    'gallery.view', 'gallery.create', 'gallery.edit', 'gallery.delete',
    'testimonials.view', 'testimonials.create', 'testimonials.edit', 'testimonials.delete',
    'newsletter.view', 'newsletter.send', 'newsletter.manage',
    'faq.view', 'faq.create', 'faq.edit', 'faq.delete',
    'announcements.view', 'announcements.create', 'announcements.edit', 'announcements.delete',
    'settings.view', 'settings.edit',
    'system.view',
  ],
  manager: [
    'dashboard.view',
    'doctors.view', 'doctors.create', 'doctors.edit',
    'services.view', 'services.create', 'services.edit',
    'appointments.view', 'appointments.create', 'appointments.edit', 'appointments.delete',
    'messages.view', 'messages.reply',
    'news.view', 'news.create', 'news.edit',
    'partners.view',
    'gallery.view', 'gallery.create', 'gallery.edit',
    'testimonials.view', 'testimonials.create', 'testimonials.edit',
    'newsletter.view', 'newsletter.send',
    'faq.view', 'faq.create', 'faq.edit',
    'announcements.view', 'announcements.create', 'announcements.edit',
  ],
  editor: [
    'dashboard.view',
    'doctors.view',
    'services.view',
    'appointments.view',
    'messages.view',
    'news.view', 'news.create', 'news.edit',
    'partners.view',
    'gallery.view', 'gallery.create', 'gallery.edit',
    'testimonials.view', 'testimonials.create', 'testimonials.edit',
    'faq.view', 'faq.create', 'faq.edit',
    'announcements.view', 'announcements.create', 'announcements.edit',
  ],
  viewer: [
    'dashboard.view',
    'doctors.view',
    'services.view',
    'appointments.view',
    'messages.view',
    'news.view',
    'partners.view',
    'gallery.view',
    'testimonials.view',
    'faq.view',
    'announcements.view',
  ],
};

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
  /** Hide this column on mobile screens (< 640px) */
  hideOnMobile?: boolean;
  /** Hide this column on tablet screens (< 1024px) */
  hideOnTablet?: boolean;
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
