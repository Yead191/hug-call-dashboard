import { describe, it, expect } from "vitest";
import {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  hasRole,
  getUserEffectivePermissions,
} from "./permissions";
import { User } from "@/types/auth.types";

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

  it("restricts ADMIN from sensitive financial approvals by default", () => {
    expect(hasPermission(mockAdmin, "withdrawals:view")).toBe(true);
    expect(hasPermission(mockAdmin, "withdrawals:approve")).toBe(false);
    expect(hasPermission(mockAdmin, "admins:create")).toBe(false);
  });

  it("limits AGENCY users to agency-scoped features", () => {
    expect(hasPermission(mockAgency, "agency_hosts:view")).toBe(true);
    expect(hasPermission(mockAgency, "earnings:view")).toBe(true);
    expect(hasPermission(mockAgency, "users:ban")).toBe(false);
    expect(hasPermission(mockAgency, "admins:view")).toBe(false);
  });

  it("supports custom permission overrides from backend", () => {
    const adminWithApproval: User = {
      ...mockAdmin,
      permissions: ["withdrawals:approve"],
    };
    expect(hasPermission(adminWithApproval, "withdrawals:approve")).toBe(true);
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
});
