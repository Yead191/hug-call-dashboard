import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Permission } from "@/types/permission.types";
import { ROUTES } from "../routePaths";

export interface PermissionGuardProps {
  permission?: Permission;
  permissions?: Permission[];
  requireAll?: boolean;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  permission,
  permissions,
  requireAll = false,
}) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = useAuth();

  let authorized = true;

  if (permission && !hasPermission(permission)) {
    authorized = false;
  }

  if (permissions && permissions.length > 0) {
    const passed = requireAll
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);
    if (!passed) {
      authorized = false;
    }
  }

  if (!authorized) {
    return <Navigate to={ROUTES.FORBIDDEN} replace />;
  }

  return <Outlet />;
};

export default PermissionGuard;
