import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Permission, Role } from "@/types/permission.types";
import { ROUTES } from "../routePaths";

export interface RoleGuardProps {
  allowedRoles: Role | Role[];
  permission?: Permission;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRoles, permission }) => {
  const { hasRole, hasPermission } = useAuth();

  if (!hasRole(allowedRoles) || (permission && !hasPermission(permission))) {
    return <Navigate to={ROUTES.FORBIDDEN} replace />;
  }

  return <Outlet />;
};

export default RoleGuard;
