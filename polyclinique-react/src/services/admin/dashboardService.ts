/**
 * Admin Dashboard Service
 * Handles dashboard statistics and recent activities
 */
import { api } from '../api';

// ===========================================
// Types
// ===========================================

/**
 * Action required items (urgent)
 */
export interface ActionRequired {
  pendingAppointments: number;
  unreadMessages: number;
  pendingApplications: number;
  draftArticles: number;
}

/**
 * Appointment statistics
 */
export interface AppointmentStats {
  total: number;
  pending: number;
  validated: number;
  today: number;
  thisWeek: number;
  change: number;
}

/**
 * Message statistics
 */
export interface MessageStats {
  total: number;
  unread: number;
  change: number;
}

/**
 * Newsletter statistics
 */
export interface NewsletterStats {
  total: number;
  active: number;
  thisMonth: number;
  change: number;
}

/**
 * Partner statistics
 */
export interface PartnerStats {
  total: number;
  active: number;
  pendingApplications: number;
  change: number;
}

/**
 * News statistics
 */
export interface NewsStats {
  total: number;
  published: number;
  drafts: number;
  thisMonth: number;
}

/**
 * Announcement statistics
 */
export interface AnnouncementStats {
  total: number;
  active: number;
}

/**
 * User statistics
 */
export interface UserStats {
  total: number;
  active: number;
}

/**
 * Doctor statistics
 */
export interface DoctorStats {
  total: number;
  active: number;
  available: number;
}

/**
 * Service statistics
 */
export interface ServiceStats {
  total: number;
  active: number;
  featured: number;
}

/**
 * Department statistics
 */
export interface DepartmentStats {
  total: number;
  active: number;
}

/**
 * Content statistics
 */
export interface ContentStats {
  gallery: {
    total: number;
    active: number;
  };
  testimonials: {
    total: number;
    active: number;
    featured: number;
  };
  faq: {
    total: number;
    active: number;
  };
}

/**
 * Activity summary
 */
export interface ActivitySummary {
  todayActions: number;
}

/**
 * Complete dashboard statistics
 */
export interface DashboardStats {
  actionRequired: ActionRequired;
  appointments: AppointmentStats;
  messages: MessageStats;
  newsletter: NewsletterStats;
  partners: PartnerStats;
  news: NewsStats;
  announcements: AnnouncementStats;
  users: UserStats;
  doctors: DoctorStats;
  services: ServiceStats;
  departments: DepartmentStats;
  content: ContentStats;
  activity: ActivitySummary;
  generatedAt: string;
}

/**
 * Recent activity user info
 */
export interface ActivityUser {
  id: string;
  name: string;
  avatar: string | null;
}

/**
 * Recent activity item
 */
export interface RecentActivity {
  id: string;
  type: string;
  action: string;
  title: string;
  description: string;
  timestamp: string;
  user: ActivityUser;
  resource: string;
  resourceId: string | null;
  details: Record<string, unknown> | null;
}

/**
 * Full dashboard data
 */
export interface DashboardData {
  stats: DashboardStats;
  recentActivities: RecentActivity[];
}

/**
 * Chart data point
 */
export interface ChartDataPoint {
  date: string;
  count: number;
}

/**
 * Activity chart data point
 */
export interface ActivityChartDataPoint {
  date: string;
  action: string;
  count: number;
}

// ===========================================
// Service
// ===========================================

export const dashboardService = {
  /**
   * Get all dashboard statistics
   */
  async getStats(): Promise<DashboardStats> {
    return api.get<DashboardStats>('/admin/dashboard/stats');
  },

  /**
   * Get recent activities for the dashboard
   */
  async getRecentActivities(limit = 10): Promise<RecentActivity[]> {
    return api.get<RecentActivity[]>('/admin/dashboard/activities', { limit });
  },

  /**
   * Get full dashboard data (stats + activities)
   */
  async getDashboardData(): Promise<DashboardData> {
    return api.get<DashboardData>('/admin/dashboard');
  },

  /**
   * Get appointment chart data
   */
  async getAppointmentChartData(days = 30): Promise<ChartDataPoint[]> {
    return api.get<ChartDataPoint[]>('/admin/dashboard/charts/appointments', { days });
  },

  /**
   * Get activity chart data
   */
  async getActivityChartData(days = 7): Promise<ActivityChartDataPoint[]> {
    return api.get<ActivityChartDataPoint[]>('/admin/dashboard/charts/activity', { days });
  },

  // Legacy methods for backward compatibility
  /**
   * Get quick appointment stats
   * @deprecated Use getStats() instead
   */
  async getAppointmentStats(): Promise<{
    total: number;
    pending: number;
    validated: number;
    rejected: number;
    completed: number;
    todayCount: number;
  }> {
    return api.get('/admin/appointments/stats');
  },

  /**
   * Get quick message stats
   * @deprecated Use getStats() instead
   */
  async getMessageStats(): Promise<{
    total: number;
    unread: number;
    quotations: number;
  }> {
    return api.get('/admin/messages/stats');
  },

  /**
   * Get quick newsletter stats
   * @deprecated Use getStats() instead
   */
  async getNewsletterStats(): Promise<{
    total: number;
    active: number;
    thisMonth: number;
  }> {
    return api.get('/admin/newsletter/stats');
  },

  /**
   * Get quick partner stats
   * @deprecated Use getStats() instead
   */
  async getPartnerStats(): Promise<{
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  }> {
    return api.get('/admin/partnership-requests/stats');
  },
};

// ===========================================
// Helper Functions
// ===========================================

/**
 * Format activity type to icon and color
 */
export const activityTypeConfig: Record<string, { icon: string; color: string; bgColor: string }> = {
  appointment: { icon: 'bi-calendar-check', color: 'text-blue-600', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
  message: { icon: 'bi-envelope', color: 'text-green-600', bgColor: 'bg-green-100 dark:bg-green-900/30' },
  user: { icon: 'bi-person', color: 'text-indigo-600', bgColor: 'bg-indigo-100 dark:bg-indigo-900/30' },
  news: { icon: 'bi-newspaper', color: 'text-purple-600', bgColor: 'bg-purple-100 dark:bg-purple-900/30' },
  announcement: { icon: 'bi-megaphone', color: 'text-orange-600', bgColor: 'bg-orange-100 dark:bg-orange-900/30' },
  partner: { icon: 'bi-building', color: 'text-teal-600', bgColor: 'bg-teal-100 dark:bg-teal-900/30' },
  testimonial: { icon: 'bi-chat-quote', color: 'text-pink-600', bgColor: 'bg-pink-100 dark:bg-pink-900/30' },
  gallery: { icon: 'bi-images', color: 'text-cyan-600', bgColor: 'bg-cyan-100 dark:bg-cyan-900/30' },
  faq: { icon: 'bi-question-circle', color: 'text-yellow-600', bgColor: 'bg-yellow-100 dark:bg-yellow-900/30' },
  service: { icon: 'bi-clipboard2-pulse', color: 'text-red-600', bgColor: 'bg-red-100 dark:bg-red-900/30' },
  doctor: { icon: 'bi-person-badge', color: 'text-emerald-600', bgColor: 'bg-emerald-100 dark:bg-emerald-900/30' },
  department: { icon: 'bi-hospital', color: 'text-violet-600', bgColor: 'bg-violet-100 dark:bg-violet-900/30' },
  settings: { icon: 'bi-gear', color: 'text-gray-600', bgColor: 'bg-gray-100 dark:bg-gray-800' },
  newsletter: { icon: 'bi-envelope-at', color: 'text-sky-600', bgColor: 'bg-sky-100 dark:bg-sky-900/30' },
  campaign: { icon: 'bi-send', color: 'text-amber-600', bgColor: 'bg-amber-100 dark:bg-amber-900/30' },
  auth: { icon: 'bi-shield-lock', color: 'text-slate-600', bgColor: 'bg-slate-100 dark:bg-slate-900/30' },
  other: { icon: 'bi-circle', color: 'text-gray-500', bgColor: 'bg-gray-100 dark:bg-gray-800' },
};

/**
 * Format action type to label
 */
export const actionLabels: Record<string, string> = {
  create: 'Création',
  update: 'Modification',
  delete: 'Suppression',
  login: 'Connexion',
  logout: 'Déconnexion',
  password_reset: 'Réinitialisation MDP',
  publish: 'Publication',
  unpublish: 'Dépublication',
  archive: 'Archivage',
  toggle_active: 'Activation',
  toggle_featured: 'Mise en avant',
};

/**
 * Get action label
 */
export const getActionLabel = (action: string): string => {
  return actionLabels[action] || action;
};

/**
 * Get activity type config
 */
export const getActivityTypeConfig = (type: string) => {
  return activityTypeConfig[type] || activityTypeConfig.other;
};

/**
 * Format relative time
 */
export const formatRelativeTime = (timestamp: string): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "À l'instant";
  if (minutes < 60) return `Il y a ${minutes}m`;
  if (hours < 24) return `Il y a ${hours}h`;
  if (days < 7) return `Il y a ${days}j`;
  
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
  });
};

export default dashboardService;
