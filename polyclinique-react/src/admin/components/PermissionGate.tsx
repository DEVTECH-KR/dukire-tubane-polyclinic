/**
 * PermissionGate Component
 * Conditionally renders children based on user permissions
 * 
 * This component provides a declarative way to show/hide UI elements
 * based on the user's permissions and roles.
 */

import React from 'react';
import { usePermission } from '../hooks/usePermission';
import { Permission, AdminRole } from '../../types/admin';

export interface PermissionGateProps {
  /**
   * Single permission required to render children
   */
  permission?: Permission;
  
  /**
   * Multiple permissions - user needs ANY of these to see children
   */
  anyPermission?: Permission[];
  
  /**
   * Multiple permissions - user needs ALL of these to see children
   */
  allPermissions?: Permission[];
  
  /**
   * Role-based check - user must have this specific role
   */
  role?: AdminRole;
  
  /**
   * Multiple roles - user needs any of these roles
   */
  anyRole?: AdminRole[];
  
  /**
   * Content to render if user has permission
   */
  children: React.ReactNode;
  
  /**
   * Optional fallback content when user doesn't have permission
   */
  fallback?: React.ReactNode;
  
  /**
   * If true, shows a loading spinner while checking permissions
   */
  showLoading?: boolean;
}

/**
 * PermissionGate - Declarative permission-based rendering
 * 
 * @example
 * ```tsx
 * // Single permission
 * <PermissionGate permission="users.create">
 *   <Button>Create User</Button>
 * </PermissionGate>
 * 
 * // Any of multiple permissions
 * <PermissionGate anyPermission={['news.edit', 'news.delete']}>
 *   <EditMenu />
 * </PermissionGate>
 * 
 * // Role-based
 * <PermissionGate role="super_admin">
 *   <DangerZone />
 * </PermissionGate>
 * 
 * // With fallback
 * <PermissionGate 
 *   permission="settings.edit" 
 *   fallback={<ReadOnlySettings />}
 * >
 *   <EditableSettings />
 * </PermissionGate>
 * ```
 */
export function PermissionGate({
  permission,
  anyPermission,
  allPermissions,
  role,
  anyRole,
  children,
  fallback = null,
  showLoading = false,
}: PermissionGateProps): React.ReactElement | null {
  const { 
    hasPermission, 
    hasAnyPermission, 
    hasAllPermissions,
    isRole,
    isAnyRole,
    isLoading,
    isSuperAdmin,
  } = usePermission();

  // Show loading state if requested
  if (isLoading && showLoading) {
    return (
      <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-8 w-20" />
    );
  }

  // Super admin bypasses all permission checks
  if (isSuperAdmin) {
    return <>{children}</>;
  }

  // Check role-based access
  if (role && !isRole(role)) {
    return <>{fallback}</>;
  }

  if (anyRole && !isAnyRole(anyRole)) {
    return <>{fallback}</>;
  }

  // Check permission-based access
  if (permission && !hasPermission(permission)) {
    return <>{fallback}</>;
  }

  if (anyPermission && !hasAnyPermission(anyPermission)) {
    return <>{fallback}</>;
  }

  if (allPermissions && !hasAllPermissions(allPermissions)) {
    return <>{fallback}</>;
  }

  // User has required access
  return <>{children}</>;
}

/**
 * Higher-order component for permission-based access
 * 
 * @example
 * ```tsx
 * const ProtectedComponent = withPermission(MyComponent, 'users.view');
 * ```
 */
export function withPermission<P extends object>(
  Component: React.ComponentType<P>,
  permission: Permission | Permission[],
  FallbackComponent?: React.ComponentType
): React.FC<P> {
  return function PermissionWrapper(props: P) {
    const permissionProp = Array.isArray(permission)
      ? { anyPermission: permission }
      : { permission };

    return (
      <PermissionGate 
        {...permissionProp}
        fallback={FallbackComponent ? <FallbackComponent /> : null}
      >
        <Component {...props} />
      </PermissionGate>
    );
  };
}

/**
 * Hook for checking if user can perform an action
 * Returns a function that can be used inline in JSX
 * 
 * @example
 * ```tsx
 * const can = useCanPerform();
 * 
 * return (
 *   <>
 *     {can('users.create') && <CreateButton />}
 *     {can('users.delete') && <DeleteButton />}
 *   </>
 * );
 * ```
 */
export function useCanPerform() {
  const { hasPermission, isSuperAdmin } = usePermission();
  
  return (permission: Permission): boolean => {
    return isSuperAdmin || hasPermission(permission);
  };
}

export default PermissionGate;
