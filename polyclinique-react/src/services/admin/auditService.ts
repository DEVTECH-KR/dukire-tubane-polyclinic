/**
 * Audit Log Service
 * Handles API calls for audit trail management
 */
import { api, PaginatedResponse } from '../api';

// ===========================================
// Types
// ===========================================

/**
 * Audit action types matching backend enum (lowercase to match database)
 */
export type AuditAction = 
  | 'create'
  | 'update'
  | 'delete'
  | 'login'
  | 'logout'
  | 'password_reset'
  | 'two_factor_enable'
  | 'two_factor_disable'
  | 'publish'
  | 'unpublish'
  | 'archive'
  | 'toggle_featured'
  | 'toggle_active';

/**
 * Audit log entry
 */
export interface AuditLog {
  id: string;
  userId: string | null;
  userName: string;
  userEmail: string;
  action: AuditAction;
  resource: string;
  resourceId: string | null;
  details: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  timestamp: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatar?: string;
  };
}

/**
 * Filter parameters for audit logs
 */
export interface AuditLogFilters {
  page?: number;
  pageSize?: number;
  action?: AuditAction;
  resource?: string;
  userId?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
}

/**
 * Paginated audit logs response
 */
export type PaginatedAuditLogs = PaginatedResponse<AuditLog>;

/**
 * Action count by type
 */
export interface ActionCount {
  action: AuditAction;
  count: number;
}

/**
 * Resource count
 */
export interface ResourceCount {
  resource: string;
  count: number;
}

/**
 * Audit statistics
 */
export interface AuditStats {
  total: number;
  byAction: ActionCount[];
  byResource: ResourceCount[];
  recentActivity: AuditLog[];
}

/**
 * User summary for filters
 */
export interface AuditUser {
  id: string;
  name: string;
  email: string;
}

// ===========================================
// Service
// ===========================================

export const auditService = {
  /**
   * Get all audit logs with filters and pagination
   */
  async getAll(filters: AuditLogFilters = {}): Promise<PaginatedAuditLogs> {
    const params: Record<string, string | number> = {};
    
    if (filters.page) params.page = filters.page;
    if (filters.pageSize) params.pageSize = filters.pageSize;
    if (filters.action) params.action = filters.action;
    if (filters.resource) params.resource = filters.resource;
    if (filters.userId) params.userId = filters.userId;
    if (filters.search) params.search = filters.search;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;

    return api.getPaginated<AuditLog>('/admin/audit-logs', params);
  },

  /**
   * Get audit statistics
   * @param days Number of days to look back (default: 30)
   */
  async getStats(days: number = 30): Promise<AuditStats> {
    return api.get<AuditStats>('/admin/audit-logs/stats', { days });
  },

  /**
   * Get audit logs for a specific resource
   */
  async getByResource(
    resource: string,
    resourceId: string,
    pagination: { page?: number; pageSize?: number } = {}
  ): Promise<PaginatedAuditLogs> {
    const params: Record<string, string | number> = {};
    if (pagination.page) params.page = pagination.page;
    if (pagination.pageSize) params.pageSize = pagination.pageSize;

    return api.getPaginated<AuditLog>(
      `/admin/audit-logs/resource/${resource}/${resourceId}`,
      params
    );
  },

  /**
   * Get audit logs for a specific user
   */
  async getByUser(
    userId: string,
    pagination: { page?: number; pageSize?: number } = {}
  ): Promise<PaginatedAuditLogs> {
    const params: Record<string, string | number> = {};
    if (pagination.page) params.page = pagination.page;
    if (pagination.pageSize) params.pageSize = pagination.pageSize;

    return api.getPaginated<AuditLog>(`/admin/audit-logs/user/${userId}`, params);
  },

  /**
   * Get unique users from audit logs for filter dropdown
   */
  async getUsers(): Promise<AuditUser[]> {
    // Fetch a sample of logs to extract unique users
    const response = await this.getAll({ pageSize: 100 });
    const userMap = new Map<string, AuditUser>();
    
    response.items.forEach(log => {
      if (log.userId && !userMap.has(log.userId)) {
        userMap.set(log.userId, {
          id: log.userId,
          name: log.userName,
          email: log.userEmail,
        });
      }
    });

    return Array.from(userMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  },

  /**
   * Export audit logs to CSV
   */
  async exportCSV(filters: AuditLogFilters = {}): Promise<AuditLog[]> {
    // Fetch all logs matching filters (paginated)
    const allLogs: AuditLog[] = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const response = await this.getAll({ ...filters, page, pageSize: 100 });
      allLogs.push(...response.items);
      hasMore = page < response.totalPages;
      page++;
    }

    return allLogs;
  },
};

// ===========================================
// Helper Functions
// ===========================================

/**
 * Map action type to display configuration (lowercase keys to match backend)
 */
export const actionTypeConfig: Record<AuditAction, { icon: string; color: string; bgColor: string; label: string }> = {
  create: { icon: 'bi-plus-circle', color: 'text-green-600', bgColor: 'bg-green-100 dark:bg-green-900/30', label: 'Création' },
  update: { icon: 'bi-pencil', color: 'text-blue-600', bgColor: 'bg-blue-100 dark:bg-blue-900/30', label: 'Modification' },
  delete: { icon: 'bi-trash', color: 'text-red-600', bgColor: 'bg-red-100 dark:bg-red-900/30', label: 'Suppression' },
  login: { icon: 'bi-box-arrow-in-right', color: 'text-emerald-600', bgColor: 'bg-emerald-100 dark:bg-emerald-900/30', label: 'Connexion' },
  logout: { icon: 'bi-box-arrow-right', color: 'text-gray-600', bgColor: 'bg-gray-100 dark:bg-gray-800', label: 'Déconnexion' },
  password_reset: { icon: 'bi-key', color: 'text-orange-600', bgColor: 'bg-orange-100 dark:bg-orange-900/30', label: 'Réinitialisation MDP' },
  two_factor_enable: { icon: 'bi-shield-check', color: 'text-purple-600', bgColor: 'bg-purple-100 dark:bg-purple-900/30', label: '2FA Activé' },
  two_factor_disable: { icon: 'bi-shield-x', color: 'text-yellow-600', bgColor: 'bg-yellow-100 dark:bg-yellow-900/30', label: '2FA Désactivé' },
  publish: { icon: 'bi-send', color: 'text-teal-600', bgColor: 'bg-teal-100 dark:bg-teal-900/30', label: 'Publication' },
  unpublish: { icon: 'bi-send-slash', color: 'text-amber-600', bgColor: 'bg-amber-100 dark:bg-amber-900/30', label: 'Dépublication' },
  archive: { icon: 'bi-archive', color: 'text-slate-600', bgColor: 'bg-slate-100 dark:bg-slate-900/30', label: 'Archivage' },
  toggle_featured: { icon: 'bi-star', color: 'text-yellow-500', bgColor: 'bg-yellow-100 dark:bg-yellow-900/30', label: 'Mise en avant' },
  toggle_active: { icon: 'bi-toggle-on', color: 'text-indigo-600', bgColor: 'bg-indigo-100 dark:bg-indigo-900/30', label: 'Activation/Désactivation' },
};

/**
 * Map resource names to French labels
 */
export const resourceLabels: Record<string, string> = {
  auth: 'Authentification',
  users: 'Utilisateurs',
  news: 'Articles',
  announcements: 'Annonces',
  appointments: 'Rendez-vous',
  messages: 'Messages',
  gallery: 'Galerie',
  settings: 'Paramètres',
  testimonials: 'Témoignages',
  newsletter: 'Newsletter',
  campaigns: 'Campagnes',
  partners: 'Partenaires',
  services: 'Services',
  doctors: 'Médecins',
  departments: 'Départements',
  faq: 'FAQ',
};

/**
 * Get resource label with fallback
 */
export const getResourceLabel = (resource: string): string => {
  return resourceLabels[resource] || resource.charAt(0).toUpperCase() + resource.slice(1);
};

/**
 * Format details object for display
 */
export const formatDetails = (details: Record<string, unknown> | null): string => {
  if (!details) return '';
  
  // Handle common detail patterns
  if (details.message && typeof details.message === 'string') {
    return details.message;
  }
  
  if (details.changes && typeof details.changes === 'object') {
    const changes = details.changes as Record<string, { old?: unknown; new?: unknown }>;
    const changedFields = Object.keys(changes);
    if (changedFields.length > 0) {
      return `Champs modifiés: ${changedFields.join(', ')}`;
    }
  }

  if (details.name && typeof details.name === 'string') {
    return details.name;
  }

  if (details.title && typeof details.title === 'string') {
    return details.title;
  }

  // Fallback: stringify first few keys
  const keys = Object.keys(details).slice(0, 3);
  if (keys.length === 0) return '';
  
  return keys.map(k => `${k}: ${String(details[k]).substring(0, 50)}`).join(', ');
};

export default auditService;
