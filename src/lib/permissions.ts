import { Permission, Role } from "@/types/permission.types";
import { User } from "@/types/auth.types";
import { AdminPageRoute, AdminPermission } from "@/types/pagePermission.types";
import { ROUTES } from "@/routes/routePaths";
import {
  ADMIN_PERMISSION_GRANTS,
  ADMIN_PERMISSION_ROUTES,
  getAdminPageRouteForPath,
  isAdminPageRoute,
  permissionsForPageGrants,
} from "./pageGrants";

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
    "tasks:view",
    "tasks:manage",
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
  SUB_ADMIN: [],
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
    (permission): permission is Permission =>
      !isAdminPageRoute(permission) && !(permission in ADMIN_PERMISSION_GRANTS)
  );
  const apiPageGrants = assignedPermissions
    .filter((permission): permission is AdminPermission => permission in ADMIN_PERMISSION_GRANTS)
    .flatMap((permission) => ADMIN_PERMISSION_GRANTS[permission]);
  const expandedPagePermissions =
    user.role === "ADMIN" || user.role === "SUB_ADMIN"
      ? [...permissionsForPageGrants(pageGrants), ...apiPageGrants]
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
    return new Set<Permission>([...operatorPermissions, ...expandedPagePermissions]);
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
  if (!pageRoute) return false;
  if (user.role === "SUB_ADMIN" && pageRoute === ROUTES.AUDIT_LOGS) return false;
  const assigned = user.permissions ?? [];
  return assigned.includes(pageRoute) || assigned.some(
    (permission) =>
      permission in ADMIN_PERMISSION_ROUTES &&
      ADMIN_PERMISSION_ROUTES[permission as AdminPermission].includes(pageRoute)
  );
}

export function hasAdminPermission(
  user: User | null | undefined,
  permission: AdminPermission
): boolean {
  return Boolean(user && (
    user.role === "SUPER_ADMIN" ||
    (user.role === "SUB_ADMIN" && user.permissions?.includes(permission)) ||
    (user.role === "ADMIN" && user.permissions?.includes(permission))
  ));
}

export function getFirstAllowedAdminRoute(
  user: User | null | undefined
): AdminPageRoute | undefined {
  if (!user) return undefined;
  if (user.role === "SUPER_ADMIN") return "/dashboard";
  if (user.role !== "SUB_ADMIN" && user.role !== "ADMIN") return undefined;
  for (const permission of Object.keys(ADMIN_PERMISSION_ROUTES) as AdminPermission[]) {
    if (hasAdminPermission(user, permission)) {
      const routes = ADMIN_PERMISSION_ROUTES[permission];
      if (routes.length) return routes[0];
    }
  }
  const legacyPageRoute = user.permissions?.find(isAdminPageRoute);
  return legacyPageRoute;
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
