import { Permission } from "@/types/permission.types";
import { AdminPageRoute, AdminPermission, ADMIN_PAGE_PERMISSION_ROUTES } from "@/types/pagePermission.types";
import { ROUTES } from "@/routes/routePaths";

export const PAGE_GRANTS: Partial<Record<AdminPageRoute, readonly Permission[]>> = {
  [ROUTES.DASHBOARD]: ["dashboard:view"],
  [ROUTES.ADMINS]: ["admins:view", "admins:create", "admins:update", "admins:delete"],
  [ROUTES.AGENCIES]: ["agencies:view", "agencies:create", "agencies:update", "agencies:suspend"],
  [ROUTES.AGENCY_ADMIN]: ["agencies:view", "agencies:create", "agencies:update", "agencies:suspend"],
  [ROUTES.USERS]: ["users:view", "users:update", "users:suspend", "users:ban"],
  [ROUTES.HOSTS]: ["hosts:view", "hosts:update", "hosts:verify"],
  [ROUTES.HOST_VERIFICATION]: ["verification:view", "verification:review"],
  [ROUTES.LIVE_STREAMS]: ["live_streams:view", "live_streams:moderate"],
  [ROUTES.PARTY_ROOMS]: ["party_rooms:view", "party_rooms:moderate"],
  [ROUTES.GAMES]: ["games:view", "games:manage"],
  [ROUTES.TASKS]: ["tasks:view", "tasks:manage"],
  [ROUTES.GIFTS]: ["gifts:view", "gifts:manage"],
  [ROUTES.PUSH_NOTIFICATIONS]: ["notifications:view"],
  [ROUTES.DIAMOND_PACKAGES]: ["diamond_packages:view", "diamond_packages:manage"],
  [ROUTES.BUY_REQUESTS]: ["buy_requests:view", "buy_requests:approve", "buy_requests:reject"],
  [ROUTES.PAYMENT_METHODS]: ["payment_methods:view"],
  [ROUTES.WITHDRAWALS]: ["withdrawals:view", "withdrawals:approve", "withdrawals:reject"],
  [ROUTES.REPORTS]: ["reports:view", "reports:resolve"],
  [ROUTES.BANS]: ["bans:view", "bans:manage"],
  [ROUTES.SUSPENSIONS]: ["suspensions:view", "suspensions:manage"],
  [ROUTES.SUPPORT_TICKETS]: ["support:view", "support:reply"],
  [ROUTES.AUDIT_LOGS]: ["audit_logs:view"],
  [ROUTES.SETTINGS]: ["settings:view", "settings:manage"],
};

export const ADMIN_PERMISSION_GRANTS: Record<AdminPermission, readonly Permission[]> = {
  DASHBOARD: ["dashboard:view"],
  USER_MANAGEMENT: ["users:view", "users:update", "users:suspend", "users:ban"],
  HOST_VERIFICATION: ["verification:view", "verification:review"],
  PACKAGES_PAYMENTS: [
    "diamond_packages:view",
    "diamond_packages:manage",
    "buy_requests:view",
    "buy_requests:approve",
    "buy_requests:reject",
  ],
  PAYMENT_METHODS: ["payment_methods:view"],
  WITHDRAWALS: ["withdrawals:view", "withdrawals:approve", "withdrawals:reject", "settings:view"],
  GIFTS: ["gifts:view", "gifts:manage"],
  PUSH_NOTIFICATIONS: ["notifications:view"],
  PARTY_ROOMS: ["party_rooms:view", "party_rooms:moderate"],
  GAMES: ["games:view", "games:manage"],
  SUPPORT: ["support:view", "support:reply"],
  AGENCIES: ["agencies:view", "agencies:create", "agencies:update", "agencies:suspend", "agencies:settle"],
  TASKS: ["tasks:view", "tasks:manage"],
};

export const ADMIN_PERMISSION_ROUTES: Record<AdminPermission, readonly AdminPageRoute[]> = {
  DASHBOARD: [ROUTES.DASHBOARD],
  USER_MANAGEMENT: [ROUTES.USERS],
  HOST_VERIFICATION: [ROUTES.HOST_VERIFICATION],
  PACKAGES_PAYMENTS: [ROUTES.DIAMOND_PACKAGES, ROUTES.BUY_REQUESTS],
  PAYMENT_METHODS: [ROUTES.PAYMENT_METHODS],
  WITHDRAWALS: [ROUTES.WITHDRAWALS, ROUTES.SETTINGS],
  GIFTS: [ROUTES.GIFTS],
  PUSH_NOTIFICATIONS: [ROUTES.PUSH_NOTIFICATIONS],
  PARTY_ROOMS: [ROUTES.PARTY_ROOMS],
  GAMES: [ROUTES.GAMES],
  SUPPORT: [ROUTES.SUPPORT_TICKETS],
  AGENCIES: [ROUTES.AGENCIES, ROUTES.AGENCY_ADMIN],
  TASKS: [ROUTES.TASKS],
};

const REPORT_ROUTE_ALIASES = [ROUTES.MODERATION_REPORTS, ROUTES.SAFETY_REPORTS];

export function isAdminPageRoute(value: string): value is AdminPageRoute {
  return (ADMIN_PAGE_PERMISSION_ROUTES as readonly string[]).includes(value);
}

export function getAdminPageRouteForPath(pathname: string): AdminPageRoute | undefined {
  if (REPORT_ROUTE_ALIASES.some((route) => pathname === route || pathname.startsWith(`${route}/`))) {
    return ROUTES.REPORTS;
  }

  return [...ADMIN_PAGE_PERMISSION_ROUTES]
    .sort((left, right) => right.length - left.length)
    .find((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export function permissionsForPageGrants(grants: readonly AdminPageRoute[]): Permission[] {
  const permissions = new Set<Permission>();
  for (const grant of grants) {
    for (const permission of PAGE_GRANTS[grant] ?? []) {
      permissions.add(permission);
    }
  }
  return [...permissions];
}
