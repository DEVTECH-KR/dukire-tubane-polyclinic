/**
 * usePermission Hook
 * Provides permission and role checking utilities for components
 * 
 * This hook centralizes all permission logic and provides a clean API
 * for checking permissions, roles, and access control throughout the admin panel.
 */

import { useMemo, useCallback } from 'react';
import { useAdmin } from '../context';
import { Permission, AdminRole, DEFAULT_ROLE_PERMISSIONS } from '../../types/admin';

export interface PermissionCheckResult {
  hasAccess: boolean;
  isLoading: boolean;
  user: ReturnType<typeof useAdmin>['user'];
}

export interface UsePermissionReturn {
  // Permission checking
  hasPermission: (permission: Permission) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
  hasAllPermissions: (permissions: Permission[]) => boolean;
  
  // Role checking
  isRole: (role: AdminRole) => boolean;
  isAnyRole: (roles: AdminRole[]) => boolean;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  
  // Access checking with loading state
  checkAccess: (permission?: Permission | Permission[]) => PermissionCheckResult;
  
  // User info
  user: ReturnType<typeof useAdmin>['user'];
  isLoading: boolean;
  isAuthenticated: boolean;
  
  // Utilities
  getEffectivePermissions: () => Permission[];
  canPerformAction: (resource: string, action: 'view' | 'create' | 'edit' | 'delete') => boolean;
}

/**
 * Hook for checking permissions and roles in components
 * 
 * @example
 * ```tsx
 * const { hasPermission, isSuperAdmin, canPerformAction } = usePermission();
 * 
 * // Check single permission
 * if (hasPermission('users.create')) {
 *   // Show create button
 * }
 * 
 * // Check resource action
 * if (canPerformAction('news', 'edit')) {
 *   // Show edit button
 * }
 * ```
 */
export function usePermission(): UsePermissionReturn {
  const { user, isLoading, isAuthenticated, hasPermission: ctxHasPermission, hasAnyPermission: ctxHasAnyPermission, hasAllPermissions: ctxHasAllPermissions } = useAdmin();

  // Check if user has a specific role
  const isRole = useCallback((role: AdminRole): boolean => {
    return user?.role === role;
  }, [user?.role]);

  // Check if user has any of the specified roles
  const isAnyRole = useCallback((roles: AdminRole[]): boolean => {
    return roles.includes(user?.role as AdminRole);
  }, [user?.role]);

  // Memoized role checks
  const isSuperAdmin = useMemo(() => user?.role === 'super_admin', [user?.role]);
  const isAdmin = useMemo(() => user?.role === 'admin' || isSuperAdmin, [user?.role, isSuperAdmin]);

  // Get all effective permissions (user permissions + role defaults)
  const getEffectivePermissions = useCallback((): Permission[] => {
    if (!user) return [];
    if (isSuperAdmin) {
      // Super admin has all permissions - return all possible permissions
      return Object.values(DEFAULT_ROLE_PERMISSIONS).flat();
    }
    
    // Combine user-specific permissions with role defaults
    const rolePermissions = DEFAULT_ROLE_PERMISSIONS[user.role] || [];
    const userPermissions = user.permissions || [];
    
    // Merge and deduplicate
    return [...new Set([...rolePermissions, ...userPermissions])];
  }, [user, isSuperAdmin]);

  // Check permission for a resource action (e.g., 'news', 'edit')
  const canPerformAction = useCallback((resource: string, action: 'view' | 'create' | 'edit' | 'delete'): boolean => {
    const permission = `${resource}.${action}` as Permission;
    return ctxHasPermission(permission);
  }, [ctxHasPermission]);

  // Check access with loading state
  const checkAccess = useCallback((permission?: Permission | Permission[]): PermissionCheckResult => {
    if (isLoading) {
      return { hasAccess: false, isLoading: true, user };
    }

    if (!permission) {
      // No permission required, just need to be authenticated
      return { hasAccess: isAuthenticated, isLoading: false, user };
    }

    const hasAccess = Array.isArray(permission) 
      ? ctxHasAnyPermission(permission)
      : ctxHasPermission(permission);

    return { hasAccess, isLoading: false, user };
  }, [isLoading, isAuthenticated, user, ctxHasPermission, ctxHasAnyPermission]);

  return {
    // Permission checking
    hasPermission: ctxHasPermission,
    hasAnyPermission: ctxHasAnyPermission,
    hasAllPermissions: ctxHasAllPermissions,
    
    // Role checking
    isRole,
    isAnyRole,
    isSuperAdmin,
    isAdmin,
    
    // Access checking
    checkAccess,
    
    // User info
    user,
    isLoading,
    isAuthenticated,
    
    // Utilities
    getEffectivePermissions,
    canPerformAction,
  };
}

export default usePermission;
