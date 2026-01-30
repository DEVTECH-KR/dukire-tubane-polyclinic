import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { AdminUser, AdminNotification, Permission } from '../../types/admin';

/**
 * AdminContext
 * Centralized state management for the admin panel
 * 
 * SECURITY NOTE: This implementation uses mock authentication for development.
 * For production, replace the login function with actual API calls and:
 * - Use httpOnly cookies for token storage (preferred) or secure token storage
 * - Implement proper JWT validation
 * - Add CSRF protection
 * - Enable 2FA verification
 */

// Token key constant - use same key everywhere
const TOKEN_KEY = 'adminToken';
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

interface AdminContextType {
  // User & Auth
  user: AdminUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<AdminUser>) => void;
  
  // Permissions
  hasPermission: (permission: Permission) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
  hasAllPermissions: (permissions: Permission[]) => boolean;
  
  // UI State
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  
  // Notifications
  notifications: AdminNotification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  addNotification: (notification: Omit<AdminNotification, 'id' | 'createdAt' | 'read'>) => void;
  deleteNotification: (id: string) => void;
  deleteAllNotifications: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

/**
 * DEVELOPMENT ONLY: Mock admin user
 * TODO: Remove for production - users should come from API
 */
const mockAdminUser: AdminUser = {
  id: 'admin-001',
  email: 'admin@dukiretubane.bi',
  firstName: 'Admin',
  lastName: 'User',
  avatar: '/assets/img/team/default-avatar.png',
  role: 'super_admin',
  permissions: [
    'dashboard.view',
    'users.view', 'users.create', 'users.edit', 'users.delete',
    'doctors.view', 'doctors.create', 'doctors.edit', 'doctors.delete',
    'appointments.view', 'appointments.create', 'appointments.edit', 'appointments.delete',
    'news.view', 'news.create', 'news.edit', 'news.delete',
    'partners.view', 'partners.create', 'partners.edit', 'partners.delete',
    'gallery.view', 'gallery.create', 'gallery.edit', 'gallery.delete',
    'testimonials.view', 'testimonials.create', 'testimonials.edit', 'testimonials.delete',
    'settings.view', 'settings.edit',
    'system.view', 'system.manage',
  ],
  isActive: true,
  lastLogin: new Date().toISOString(),
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: new Date().toISOString(),
};

// Mock notifications with actionUrls
const mockNotifications: AdminNotification[] = [
  {
    id: '1',
    type: 'info',
    title: 'Nouvelle demande de RDV',
    message: 'Marie Nshimirimana a demandé un rendez-vous pour demain.',
    read: false,
    actionUrl: '/admin/appointment-requests',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    type: 'success',
    title: 'Nouveau message',
    message: 'Vous avez reçu une demande de devis de Jean Ndayisaba.',
    read: false,
    actionUrl: '/admin/messages',
    createdAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: '3',
    type: 'warning',
    title: 'Demande de partenariat',
    message: 'HealthTech Solutions souhaite devenir partenaire.',
    read: false,
    actionUrl: '/admin/partners/requests',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: '4',
    type: 'info',
    title: 'Nouvel abonné newsletter',
    message: 'pierre.niyongabo@email.com s\'est inscrit à la newsletter.',
    read: true,
    actionUrl: '/admin/newsletter',
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
];

export const AdminProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotification[]>(mockNotifications);
  const [lastActivity, setLastActivity] = useState<number>(Date.now());

  /**
   * Logout function - clears user state and token
   */
  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(TOKEN_KEY);
    // TODO: Call API to invalidate token server-side
    // await authService.logout();
  }, []);

  /**
   * Update last activity timestamp
   */
  const updateActivity = useCallback(() => {
    setLastActivity(Date.now());
  }, []);

  /**
   * Check session timeout
   */
  useEffect(() => {
    if (!user) return;

    const checkSession = () => {
      const now = Date.now();
      if (now - lastActivity > SESSION_TIMEOUT) {
        // Session expired
        logout();
      }
    };

    // Check every minute
    const interval = setInterval(checkSession, 60000);

    // Update activity on user interaction
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach(event => {
      document.addEventListener(event, updateActivity, { passive: true });
    });

    return () => {
      clearInterval(interval);
      events.forEach(event => {
        document.removeEventListener(event, updateActivity);
      });
    };
  }, [user, lastActivity, logout, updateActivity]);

  /**
   * Check authentication on mount
   */
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem(TOKEN_KEY);
      
      if (token) {
        // TODO: Replace with actual token validation API call
        // const response = await authService.validateToken(token);
        // if (response.valid) {
        //   setUser(response.user);
        // }
        
        // DEVELOPMENT: Auto-login with mock user when token exists
        setUser(mockAdminUser);
      }
      
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  /**
   * Auto dark mode based on system preference
   */
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e: MediaQueryListEvent | MediaQueryList) => {
      if (e.matches) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };

    handleChange(mediaQuery);
    mediaQuery.addEventListener('change', handleChange);
    
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  /**
   * Login function
   * TODO: Replace with actual API call for production
   */
  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // TODO: Replace with actual API authentication
      // const response = await authService.login(email, password);
      // if (response.success) {
      //   if (response.requiresTwoFactor) {
      //     // Return special state for 2FA
      //     return { success: true, requiresTwoFactor: true, pendingToken: response.pendingToken };
      //   }
      //   setUser(response.user);
      //   localStorage.setItem(TOKEN_KEY, response.token);
      //   return { success: true };
      // }
      
      // DEVELOPMENT ONLY: Mock authentication
      // In production, NEVER hardcode credentials
      if (import.meta.env.DEV && email === 'admin@dukiretubane.bi' && password === 'admin123') {
        setUser(mockAdminUser);
        localStorage.setItem(TOKEN_KEY, 'mock-jwt-token-' + Date.now());
        setLastActivity(Date.now());
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Update user profile
   */
  const updateProfile = (data: Partial<AdminUser>) => {
    if (user) {
      setUser({ ...user, ...data, updatedAt: new Date().toISOString() });
      // TODO: Call API to persist changes
      // await userService.updateProfile(data);
    }
  };

  /**
   * Permission checking functions
   */
  const hasPermission = (permission: Permission): boolean => {
    if (!user) return false;
    if (user.role === 'super_admin') return true;
    return user.permissions.includes(permission);
  };

  const hasAnyPermission = (permissions: Permission[]): boolean => {
    return permissions.some(p => hasPermission(p));
  };

  const hasAllPermissions = (permissions: Permission[]): boolean => {
    return permissions.every(p => hasPermission(p));
  };

  /**
   * Notification functions
   */
  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
    // TODO: Call API to persist
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    // TODO: Call API to persist
  };

  const addNotification = (notification: Omit<AdminNotification, 'id' | 'createdAt' | 'read'>) => {
    const newNotification: AdminNotification = {
      ...notification,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      read: false,
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    // TODO: Call API to persist
  };

  const deleteAllNotifications = () => {
    setNotifications([]);
    // TODO: Call API to persist
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <AdminContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        updateProfile,
        hasPermission,
        hasAnyPermission,
        hasAllPermissions,
        sidebarOpen,
        setSidebarOpen,
        sidebarCollapsed,
        setSidebarCollapsed,
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        addNotification,
        deleteNotification,
        deleteAllNotifications,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};

export default AdminContext;
