import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { Permission, Role } from "@/types/permission.types";

export interface PermissionGateProps {
  permission?: Permission;
  permissions?: Permission[];
  requireAll?: boolean;
  roles?: Role | Role[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export const PermissionGate: React.FC<PermissionGateProps> = ({
  permission,
  permissions,
  requireAll = false,
  roles,
  fallback = null,
  children,
}) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions, hasRole } = useAuth();

  // Role check if specified
  if (roles && !hasRole(roles)) {
    return <>{fallback}</>;
  }

  // Single permission check
  if (permission && !hasPermission(permission)) {
    return <>{fallback}</>;
  }

  // Multiple permissions check
  if (permissions && permissions.length > 0) {
    const passed = requireAll
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);

    if (!passed) {
      return <>{fallback}</>;
    }
  }

  return <>{children}</>;
};

export default PermissionGate;
