import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { AdminUser, AdminNotification, Permission } from '../../types/admin';
import { authService, LoginResponse } from '../../services/authService';
import { tokenManager, ApiError } from '../../services/api';
import { notificationService } from '../../services/admin';
import { useNotificationSocket } from '../../hooks/useNotificationSocket';

/**
 * AdminContext
 * Centralized state management for the admin panel
 * 
 * Features:
 * - Real API authentication with JWT tokens
 * - Automatic token refresh
 * - Session timeout management
 * - 2FA support
 * - Permission-based access control
 */

// Session timeout (from env or default 30 minutes)
const SESSION_TIMEOUT = (parseInt(import.meta.env.VITE_SESSION_TIMEOUT || '30', 10)) * 60 * 1000;

// ===========================================
// Types
// ===========================================

export interface LoginResult {
  success: boolean;
  requires2FA?: boolean;
  pendingToken?: string;
  rememberMe?: boolean;
  error?: string;
  remainingAttempts?: number;
}

interface AdminContextType {
  // User & Auth
  user: AdminUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<LoginResult>;
  verify2FA: (code: string, pendingToken: string, rememberMe?: boolean) => Promise<LoginResult>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<AdminUser>) => Promise<void>;
  refreshUser: () => Promise<void>;
  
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
  
  // WebSocket status
  isSocketConnected: boolean;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

// ===========================================
// Provider Component
// ===========================================

export const AdminProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [lastActivity, setLastActivity] = useState<number>(Date.now());
  
  // Track if we've shown a notification toast to avoid duplicates
  const shownNotificationIds = useRef<Set<string>>(new Set());

  // ===========================================
  // Logout Handler
  // ===========================================

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore errors during logout
    } finally {
      setUser(null);
      setNotifications([]);
    }
  }, []);

  // ===========================================
  // Activity Tracking
  // ===========================================

  const updateActivity = useCallback(() => {
    setLastActivity(Date.now());
  }, []);

  // Session timeout check
  useEffect(() => {
    if (!user) return;

    const checkSession = () => {
      const now = Date.now();
      if (now - lastActivity > SESSION_TIMEOUT) {
        logout();
      }
    };

    const interval = setInterval(checkSession, 60000);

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

  // ===========================================
  // Auth Event Listeners
  // ===========================================

  useEffect(() => {
    const handleLogout = () => {
      setUser(null);
      setNotifications([]);
    };

    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  // ===========================================
  // Initial Auth Check
  // ===========================================

  useEffect(() => {
    const checkAuth = async () => {
      if (!tokenManager.isAuthenticated()) {
        setIsLoading(false);
        return;
      }

      try {
        const currentUser = await authService.getCurrentUser();
        setUser(currentUser);
        setLastActivity(Date.now());
        
        // TODO: Load notifications from API
        // const notifs = await notificationService.getNotifications();
        // setNotifications(notifs);
      } catch (error) {
        const apiError = error as ApiError;
        if (apiError.status === 401) {
          tokenManager.clearTokens();
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  // ===========================================
  // Dark Mode
  // ===========================================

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

  // ===========================================
  // Login
  // ===========================================

  const login = async (email: string, password: string, rememberMe: boolean = false): Promise<LoginResult> => {
    setIsLoading(true);
    try {
      const response: LoginResponse = await authService.login({ email, password, rememberMe });
      
      if (response.requiresTwoFactor) {
        return {
          success: true,
          requires2FA: true,
          pendingToken: response.pendingToken,
          rememberMe, // Pass through for 2FA verification
        };
      }

      setUser(response.user);
      setLastActivity(Date.now());
      
      return { success: true };
    } catch (error) {
      const apiError = error as ApiError;
      // The error message is already translated by the API client
      // Include remaining attempts if available
      return {
        success: false,
        error: apiError.message,
        remainingAttempts: apiError.params?.remainingAttempts as number | undefined,
      };
    } finally {
      setIsLoading(false);
    }
  };

  // ===========================================
  // 2FA Verification
  // ===========================================

  const verify2FA = async (code: string, pendingToken: string, rememberMe: boolean = false): Promise<LoginResult> => {
    setIsLoading(true);
    try {
      const response = await authService.verify2FA(code, pendingToken, rememberMe);
      
      setUser(response.user);
      setLastActivity(Date.now());
      
      return { success: true };
    } catch (error) {
      const apiError = error as ApiError;
      // The error message is already translated by the API client
      return {
        success: false,
        error: apiError.message,
      };
    } finally {
      setIsLoading(false);
    }
  };

  // ===========================================
  // Profile Management
  // ===========================================

  const updateProfile = async (data: Partial<AdminUser>) => {
    if (!user) return;

    try {
      const updatedUser = await authService.updateProfile(data);
      setUser(updatedUser);
    } catch (error) {
      throw error;
    }
  };

  const refreshUser = async () => {
    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
    } catch {
      // If refresh fails, user state remains unchanged
    }
  };

  // ===========================================
  // Permissions
  // ===========================================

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

  // ===========================================
  // Notifications
  // ===========================================

  // Load notifications when user is authenticated
  const loadNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const response = await notificationService.getAll({ pageSize: 50 });
      setNotifications(response.items || []);
    } catch {
      // Silently fail - notifications are not critical
      setNotifications([]);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadNotifications();
    }
  }, [user, loadNotifications]);

  // ===========================================
  // WebSocket Real-time Notifications
  // ===========================================

  // Handle new notification from WebSocket
  const handleNewNotification = useCallback((notification: AdminNotification) => {
    // Add to notifications list if not already present
    setNotifications(prev => {
      const exists = prev.some(n => n.id === notification.id);
      if (exists) return prev;
      return [notification, ...prev];
    });

    // Track that we've received this notification (for toast display)
    if (!shownNotificationIds.current.has(notification.id)) {
      shownNotificationIds.current.add(notification.id);
      
      // Dispatch custom event for toast notification
      // This allows components outside the context to show toasts
      window.dispatchEvent(new CustomEvent('admin:new-notification', {
        detail: notification
      }));
    }
  }, []);

  // WebSocket connection
  const { 
    isConnected: isSocketConnected,
    markAsRead: socketMarkAsRead,
    markAllAsRead: socketMarkAllAsRead,
  } = useNotificationSocket({
    token: tokenManager.getAccessToken(),
    enabled: !!user,
    onNotification: handleNewNotification,
    onConnect: () => {
      console.log('[AdminContext] WebSocket connected');
    },
    onDisconnect: () => {
      console.log('[AdminContext] WebSocket disconnected');
    },
    onError: (error) => {
      console.error('[AdminContext] WebSocket error:', error);
    },
  });

  const markAsRead = async (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
    try {
      // Use WebSocket if connected, otherwise fall back to REST API
      if (isSocketConnected) {
        socketMarkAsRead(id);
      } else {
        await notificationService.markAsRead(id);
      }
    } catch {
      // Revert on error
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, read: false } : n))
      );
    }
  };

  const markAllAsRead = async () => {
    const previousNotifications = notifications;
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    try {
      // Use WebSocket if connected, otherwise fall back to REST API
      if (isSocketConnected) {
        socketMarkAllAsRead();
      } else {
        await notificationService.markAllAsRead();
      }
    } catch {
      // Revert on error
      setNotifications(previousNotifications);
    }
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

  const deleteNotification = async (id: string) => {
    const previousNotifications = notifications;
    setNotifications(prev => prev.filter(n => n.id !== id));
    try {
      await notificationService.delete(id);
    } catch {
      // Revert on error
      setNotifications(previousNotifications);
    }
  };

  const deleteAllNotifications = async () => {
    const previousNotifications = notifications;
    setNotifications([]);
    try {
      await notificationService.deleteAll();
    } catch {
      // Revert on error
      setNotifications(previousNotifications);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // ===========================================
  // Context Value
  // ===========================================

  return (
    <AdminContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        verify2FA,
        logout,
        updateProfile,
        refreshUser,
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
        isSocketConnected,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

// ===========================================
// Hook
// ===========================================

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};

export default AdminContext;
