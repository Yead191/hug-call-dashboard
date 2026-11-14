import { Permission, Role } from "@/types/permission.types";
import { User } from "@/types/auth.types";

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
  ADMIN: [
    "dashboard:view",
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
    "buy_requests:view",
    "withdrawals:view",
    // Notice: Financial approval permissions (buy_requests:approve, withdrawals:approve) are omitted for regular ADMIN
    "reports:view",
    "reports:resolve",
    "bans:view",
    "bans:manage",
    "suspensions:view",
    "suspensions:manage",
    "support:view",
    "support:reply",
    "disputes:view",
    "transactions:view",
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
 * Computes all effective permissions for a user (combining role defaults + custom overrides).
 */
export function getUserEffectivePermissions(user: User | null | undefined): Set<Permission> {
  if (!user) return new Set();

  const roleDefaults = ROLE_DEFAULT_PERMISSIONS[user.role] ?? [];
  const permissions = new Set<Permission>(roleDefaults);

  // If backend provided custom permission overrides:
  if (user.permissions && Array.isArray(user.permissions)) {
    for (const perm of user.permissions) {
      permissions.add(perm);
    }
  }

  return permissions;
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
