import { Permission, Role } from "@/types/permission.types";
import { User } from "@/types/auth.types";
import { AdminPageRoute } from "@/types/pagePermission.types";
import { getAdminPageRouteForPath, isAdminPageRoute, permissionsForPageGrants } from "./pageGrants";

/**
 * Default role-to-permission policies.
 * Structure allows backend-provided custom user.permissions to extend or override defaults.
 */
export const ROLE_DEFAULT_PERMISSIONS: Record<Role, readonly Permission[]> = {
  SUPER_ADMIN: [
    "dashboard:view",
    "admins:view",
    "admins:create",
    "admins:update",
    "admins:delete",
    "agencies:view",
    "agencies:create",
    "agencies:update",
    "agencies:suspend",
    "users:view",
    "users:update",
    "users:suspend",
    "users:ban",
    "hosts:view",
    "hosts:update",
    "hosts:verify",
    "verification:view",
    "verification:review",
    "live_streams:view",
    "live_streams:moderate",
    "party_rooms:view",
    "party_rooms:moderate",
    "games:view",
    "games:manage",
    "gifts:view",
    "gifts:manage",
    "diamond_packages:view",
    "diamond_packages:manage",
    "buy_requests:view",
    "buy_requests:approve",
    "buy_requests:reject",
    "withdrawals:view",
    "withdrawals:approve",
    "withdrawals:reject",
    "reports:view",
    "reports:resolve",
    "bans:view",
    "bans:manage",
    "suspensions:view",
    "suspensions:manage",
    "agency_hosts:view",
    "agency_hosts:manage",
    "earnings:view",
    "commissions:view",
    "diamonds_sell:view",
    "support:view",
    "support:reply",
    "disputes:view",
    "disputes:resolve",
    "transactions:view",
    "notifications:view",
    "audit_logs:view",
    "system_logs:view",
    "roles_permissions:view",
    "roles_permissions:manage",
    "settings:view",
    "settings:manage",
    "security:manage",
  ],
  // Admins do not inherit a bundle. Super admin grants areas, and that list is the access.
  ADMIN: ["dashboard:view"],
  // Sub-admins receive operational moderation & finance review defaults unless backend returns granular permissions.
  SUB_ADMIN: [
    "dashboard:view",
    "agencies:view",
    "agencies:update",
    "users:view",
    "users:update",
    "users:suspend",
    "users:ban",
    "hosts:view",
    "hosts:update",
    "hosts:verify",
    "verification:view",
    "verification:review",
    "live_streams:view",
    "live_streams:moderate",
    "party_rooms:view",
    "party_rooms:moderate",
    "games:view",
    "games:manage",
    "gifts:view",
    "gifts:manage",
    "buy_requests:view",
    "buy_requests:approve",
    "buy_requests:reject",
    "withdrawals:view",
    "withdrawals:approve",
    "withdrawals:reject",
    "reports:view",
    "reports:resolve",
    "bans:view",
    "bans:manage",
    "suspensions:view",
    "suspensions:manage",
    "audit_logs:view",
    "notifications:view",
    "settings:view",
  ],
  AGENCY: [
    "dashboard:view",
    "agency_hosts:view",
    "agency_hosts:manage",
    "earnings:view",
    "commissions:view",
    "diamonds_sell:view",
    "support:view",
    "support:reply",
    "notifications:view",
    "settings:view",
  ],
};

/**
 * Effective access.
 * SUPER_ADMIN and AGENCY use their role bundle, plus any extra grants.
 * ADMIN uses only the areas a super admin checked. Dashboard stays available so they can sign in.
 */
export function getUserEffectivePermissions(user: User | null | undefined): Set<Permission> {
  if (!user) return new Set();

  const assignedPermissions = user.permissions ?? [];
  const pageGrants = assignedPermissions.filter(isAdminPageRoute);
  const explicitPermissions = assignedPermissions.filter(
    (permission): permission is Permission => !isAdminPageRoute(permission)
  );
  const expandedPagePermissions =
    user.role === "ADMIN" || user.role === "SUB_ADMIN"
      ? permissionsForPageGrants(pageGrants)
      : [];
  const operatorPermissions = explicitPermissions.filter(
    (permission) =>
      user.role === "SUPER_ADMIN" ||
      (permission !== "diamond_packages:view" && permission !== "diamond_packages:manage")
  );

  if (user.role === "ADMIN") {
    return new Set<Permission>([
      "dashboard:view",
      ...operatorPermissions,
      ...expandedPagePermissions,
    ]);
  }

  if (user.role === "SUB_ADMIN") {
    const base =
      assignedPermissions.length > 0
        ? ["dashboard:view" as Permission, ...operatorPermissions, ...expandedPagePermissions]
        : ROLE_DEFAULT_PERMISSIONS.SUB_ADMIN;
    return new Set<Permission>(base);
  }

  const effectivePermissions = new Set<Permission>(
    ROLE_DEFAULT_PERMISSIONS[user.role] ?? []
  );
  for (const permission of operatorPermissions) {
    effectivePermissions.add(permission);
  }
  return effectivePermissions;
}

export function hasAdminPageAccess(
  user: User | null | undefined,
  pathname: string
): boolean {
  if (!user || (user.role !== "ADMIN" && user.role !== "SUB_ADMIN")) return false;
  const pageRoute: AdminPageRoute | undefined = getAdminPageRouteForPath(pathname);
  return Boolean(pageRoute && user.permissions?.includes(pageRoute));
}

/**
 * Checks if user has a specific permission.
 */
export function hasPermission(
  user: User | null | undefined,
  permission: Permission
): boolean {
  if (!user) return false;
  const effective = getUserEffectivePermissions(user);
  return effective.has(permission);
}

/**
 * Checks if user has at least one of the specified permissions.
 */
export function hasAnyPermission(
  user: User | null | undefined,
  permissions: Permission[]
): boolean {
  if (!user || permissions.length === 0) return false;
  const effective = getUserEffectivePermissions(user);
  return permissions.some((perm) => effective.has(perm));
}

/**
 * Checks if user has all of the specified permissions.
 */
export function hasAllPermissions(
  user: User | null | undefined,
  permissions: Permission[]
): boolean {
  if (!user) return false;
  if (permissions.length === 0) return true;
  const effective = getUserEffectivePermissions(user);
  return permissions.every((perm) => effective.has(perm));
}

/**
 * Checks if user has one of the allowed roles.
 */
export function hasRole(
  user: User | null | undefined,
  allowedRoles: Role | Role[]
): boolean {
  if (!user) return false;
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  return roles.includes(user.role);
}
