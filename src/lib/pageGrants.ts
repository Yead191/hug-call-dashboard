import { AdminPermissionKey } from "@/features/admins/types/admin.types";
import { Permission } from "@/types/permission.types";

/**
 * Each checkbox on the administrator form is one area.
 * Checking it opens that area's pages, including the detail screens inside them.
 */
export const PAGE_GRANTS: Record<AdminPermissionKey, readonly Permission[]> = {
  user_management: ["users:view", "users:update", "users:suspend", "users:ban", "bans:view", "bans:manage", "suspensions:view", "suspensions:manage"],
  host_management: ["hosts:view", "hosts:update", "hosts:verify"],
  reports_moderation: ["reports:view", "reports:resolve"],
  finance: ["withdrawals:view", "withdrawals:approve", "withdrawals:reject"],
  host_verification: ["verification:view", "verification:review"],
  streams_rooms: [
    "live_streams:view",
    "live_streams:moderate",
    "party_rooms:view",
    "party_rooms:moderate",
    "games:view",
  ],
  buy_requests: ["buy_requests:view", "buy_requests:approve", "buy_requests:reject"],
  agency_management: ["agencies:view", "agencies:create", "agencies:update", "agencies:suspend"],
  security_audit: ["audit_logs:view"],
};

export function permissionsForPageGrants(grants: readonly AdminPermissionKey[]): Permission[] {
  const granted = new Set<Permission>(["dashboard:view"]);
  for (const grant of grants) {
    for (const permission of PAGE_GRANTS[grant] ?? []) {
      granted.add(permission);
    }
  }
  return [...granted];
}
