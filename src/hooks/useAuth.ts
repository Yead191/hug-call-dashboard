import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/app/store";
import { logout as logoutAction } from "@/features/auth/slice/authSlice";
import { baseApi } from "@/api";
import { authStorage } from "@/services/auth/auth-storage";
import {
  hasPermission as checkPermission,
  hasAnyPermission as checkAnyPermission,
  hasAllPermissions as checkAllPermissions,
  hasRole as checkRole,
  hasAdminPageAccess as checkAdminPageAccess,
} from "@/lib/permissions";
import { Permission, Role } from "@/types/permission.types";

export function useAuth() {
  const dispatch = useAppDispatch();
  const { user, accessToken, authMode, isAuthenticated, isLoading, error } =
    useAppSelector((state) => state.auth);

  const logout = useCallback(() => {
    dispatch(logoutAction());
    dispatch(baseApi.util.resetApiState());
    authStorage.broadcastLogout();
  }, [dispatch]);

  const hasPermission = useCallback(
    (permission: Permission) => checkPermission(user, permission),
    [user]
  );

  const hasAnyPermission = useCallback(
    (permissions: Permission[]) => checkAnyPermission(user, permissions),
    [user]
  );

  const hasAllPermissions = useCallback(
    (permissions: Permission[]) => checkAllPermissions(user, permissions),
    [user]
  );

  const hasRole = useCallback(
    (allowedRoles: Role | Role[]) => checkRole(user, allowedRoles),
    [user]
  );

  const hasAdminPageAccess = useCallback(
    (pathname: string) => checkAdminPageAccess(user, pathname),
    [user]
  );

  return {
    user,
    role: user?.role,
    accessToken,
    authMode,
    isAuthenticated,
    isLoading,
    error,
    logout,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
    hasAdminPageAccess,
  };
}
