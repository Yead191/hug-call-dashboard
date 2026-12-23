import { describe, it, expect } from "vitest";
import {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  hasRole,
  hasAdminPageAccess,
  getUserEffectivePermissions,
} from "./permissions";
import { User } from "@/types/auth.types";
import { ADMIN_PAGE_PERMISSION_ROUTES } from "@/types/pagePermission.types";
import { ROUTES } from "@/routes/routePaths";

const mockSuperAdmin: User = {
  id: "usr-super-1",
  fullName: "Super Admin",
  email: "superadmin@hugcall.com",
  role: "SUPER_ADMIN",
  status: "ACTIVE",
  createdAt: "2026-01-01T00:00:00Z",
};

const mockAdmin: User = {
  id: "usr-admin-1",
  fullName: "Operations Admin",
  email: "admin@hugcall.com",
  role: "ADMIN",
  status: "ACTIVE",
  createdAt: "2026-01-01T00:00:00Z",
};

const mockAgency: User = {
  id: "usr-agency-1",
  fullName: "Agency Manager",
  email: "agency@hugcall.com",
  role: "AGENCY",
  agencyId: "agn-101",
  agencyName: "Starlight Agency",
  status: "ACTIVE",
  createdAt: "2026-01-01T00:00:00Z",
};

describe("RBAC Permissions", () => {
  it("grants SUPER_ADMIN platform-level permissions", () => {
    expect(hasPermission(mockSuperAdmin, "admins:create")).toBe(true);
    expect(hasPermission(mockSuperAdmin, "withdrawals:approve")).toBe(true);
    expect(hasPermission(mockSuperAdmin, "security:manage")).toBe(true);
  });

  it("gives an admin only dashboard until areas are granted", () => {
    expect(hasPermission(mockAdmin, "dashboard:view")).toBe(true);
    expect(hasPermission(mockAdmin, "withdrawals:view")).toBe(false);
    expect(hasPermission(mockAdmin, "users:view")).toBe(false);
    expect(hasPermission(mockAdmin, "admins:create")).toBe(false);
  });

  it("limits AGENCY users to agency-scoped features", () => {
    expect(hasPermission(mockAgency, "agency_hosts:view")).toBe(true);
    expect(hasPermission(mockAgency, "earnings:view")).toBe(true);
    expect(hasPermission(mockAgency, "users:ban")).toBe(false);
    expect(hasPermission(mockAgency, "admins:view")).toBe(false);
  });

  it("keeps diamond packages with the super admin", () => {
    const financeAdmin: User = {
      ...mockAdmin,
      permissions: [
        "buy_requests:view",
        "buy_requests:approve",
        "buy_requests:reject",
        "diamond_packages:view",
        "diamond_packages:manage",
      ],
    };
    expect(hasPermission(financeAdmin, "buy_requests:view")).toBe(true);
    expect(hasPermission(financeAdmin, "buy_requests:approve")).toBe(true);
    expect(hasPermission(financeAdmin, "diamond_packages:view")).toBe(false);
    expect(hasPermission(financeAdmin, "diamond_packages:manage")).toBe(false);
    expect(hasPermission(mockSuperAdmin, "diamond_packages:manage")).toBe(true);
  });

  it("limits an admin to the granted areas", () => {
    const limitedAdmin: User = {
      ...mockAdmin,
      permissions: ["users:view", "reports:view"],
    };
    expect(hasPermission(limitedAdmin, "users:view")).toBe(true);
    expect(hasPermission(limitedAdmin, "reports:view")).toBe(true);
    expect(hasPermission(limitedAdmin, "withdrawals:view")).toBe(false);
    expect(hasPermission(limitedAdmin, "hosts:view")).toBe(false);
  });

  it("expands selected page routes to full page permissions and nested access", () => {
    const pageAdmin: User = {
      ...mockAdmin,
      permissions: [ROUTES.GAMES],
    };

    expect(hasPermission(pageAdmin, "games:view")).toBe(true);
    expect(hasPermission(pageAdmin, "games:manage")).toBe(true);
    expect(hasAdminPageAccess(pageAdmin, "/games/rounds/round-1")).toBe(true);
    expect(hasAdminPageAccess(pageAdmin, ROUTES.USERS)).toBe(false);
  });

  it("does not apply administrator page grants to agency accounts", () => {
    const agencyWithPageGrant: User = {
      ...mockAgency,
      permissions: [ROUTES.USERS],
    };

    expect(hasAdminPageAccess(agencyWithPageGrant, ROUTES.USERS)).toBe(false);
    expect(hasPermission(agencyWithPageGrant, "users:view")).toBe(false);
  });

  it("maps report aliases to the Reports page grant", () => {
    const reportsAdmin: User = {
      ...mockAdmin,
      permissions: [ROUTES.REPORTS],
    };

    expect(hasAdminPageAccess(reportsAdmin, ROUTES.SAFETY_REPORTS)).toBe(true);
    expect(hasPermission(reportsAdmin, "reports:resolve")).toBe(true);
  });

  it("checks hasAnyPermission correctly", () => {
    expect(
      hasAnyPermission(mockAgency, ["users:view", "agency_hosts:view"])
    ).toBe(true);
    expect(
      hasAnyPermission(mockAgency, ["users:view", "admins:view"])
    ).toBe(false);
  });

  it("checks hasAllPermissions correctly", () => {
    expect(
      hasAllPermissions(mockSuperAdmin, ["dashboard:view", "admins:view"])
    ).toBe(true);
    expect(
      hasAllPermissions(mockAdmin, ["dashboard:view", "admins:view"])
    ).toBe(false);
  });

  it("checks hasRole correctly", () => {
    expect(hasRole(mockSuperAdmin, "SUPER_ADMIN")).toBe(true);
    expect(hasRole(mockAdmin, ["SUPER_ADMIN", "ADMIN"])).toBe(true);
    expect(hasRole(mockAgency, ["SUPER_ADMIN", "ADMIN"])).toBe(false);
  });

  it("handles null or undefined user safely", () => {
    expect(hasPermission(null, "dashboard:view")).toBe(false);
    expect(hasAnyPermission(undefined, ["dashboard:view"])).toBe(false);
    expect(hasRole(null, "ADMIN")).toBe(false);
    expect(getUserEffectivePermissions(null).size).toBe(0);
  });

  it("uses only backend-assigned SUB_ADMIN page permissions", () => {
    const subAdminDefault: User = {
      id: "sub-1",
      fullName: "Sub Admin",
      email: "subadmin@hugcall.com",
      role: "SUB_ADMIN",
      status: "ACTIVE",
      createdAt: "2026-01-01T00:00:00Z",
    };

    expect(hasPermission(subAdminDefault, "users:view")).toBe(false);
    expect(hasPermission(subAdminDefault, "withdrawals:approve")).toBe(false);
    expect(hasPermission(subAdminDefault, "admins:create")).toBe(false);
    expect(hasPermission(subAdminDefault, "diamond_packages:manage")).toBe(false);

    const scopedSubAdmin: User = {
      ...subAdminDefault,
      permissions: ["USER_MANAGEMENT", "WITHDRAWALS", "PACKAGES_PAYMENTS"],
    };
    expect(hasPermission(scopedSubAdmin, "users:view")).toBe(true);
    expect(hasPermission(scopedSubAdmin, "withdrawals:approve")).toBe(true);
    expect(hasPermission(scopedSubAdmin, "diamond_packages:view")).toBe(true);
    expect(hasPermission(scopedSubAdmin, "diamond_packages:manage")).toBe(true);
  });

  it("only exposes the host verification page for host verification permissions", () => {
    const hostVerificationAdmin: User = {
      ...mockAdmin,
      role: "SUB_ADMIN",
      permissions: ["HOST_VERIFICATION"],
    };

    expect(hasAdminPageAccess(hostVerificationAdmin, ROUTES.HOST_VERIFICATION)).toBe(true);
    expect(ADMIN_PAGE_PERMISSION_ROUTES).not.toContain("/verification");
  });

  it("limits the Tasks page to sub-admins explicitly granted TASKS", () => {
    const tasksAdmin: User = {
      ...mockAdmin,
      role: "SUB_ADMIN",
      permissions: ["TASKS"],
    };

    expect(hasAdminPageAccess(tasksAdmin, ROUTES.TASKS)).toBe(true);
    expect(hasPermission(tasksAdmin, "tasks:view")).toBe(true);
    expect(hasPermission(tasksAdmin, "tasks:manage")).toBe(true);
    expect(hasAdminPageAccess({ ...tasksAdmin, permissions: [] }, ROUTES.TASKS)).toBe(false);
    expect(hasPermission({ ...tasksAdmin, permissions: [] }, "tasks:view")).toBe(false);
    expect(hasAdminPageAccess(mockAgency, ROUTES.TASKS)).toBe(false);
  });

  it("does not grant audit logs page access to sub admins", () => {
    const subAdminWithAuditGrant: User = {
      id: "sub-2",
      fullName: "Sub Admin",
      email: "subadmin@hugcall.com",
      role: "SUB_ADMIN",
      status: "ACTIVE",
      createdAt: "2026-01-01T00:00:00Z",
      permissions: [ROUTES.AUDIT_LOGS],
    };

    expect(hasAdminPageAccess(subAdminWithAuditGrant, ROUTES.AUDIT_LOGS)).toBe(false);
    expect(hasAdminPageAccess({ ...mockAdmin, permissions: [ROUTES.AUDIT_LOGS] }, ROUTES.AUDIT_LOGS)).toBe(true);
  });
});
