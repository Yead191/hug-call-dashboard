import { describe, expect, it } from "vitest";
import { NAVIGATION_ITEMS } from "@/config/navigation.config";
import { ADMIN_PAGE_PERMISSION_ROUTES } from "@/types/pagePermission.types";
import { PERMISSION_OPTIONS } from "./config/adminPermissions";

describe("administrator page access options", () => {
  const permissionRoutes: string[] = PERMISSION_OPTIONS.map((option) => option.key);

  it("uses each configured admin page route exactly once", () => {
    expect(new Set(permissionRoutes).size).toBe(permissionRoutes.length);
    expect([...permissionRoutes].sort()).toEqual([...ADMIN_PAGE_PERMISSION_ROUTES].sort());
  });

  it("includes every dashboard page available to a super admin", () => {
    const superAdminPages = NAVIGATION_ITEMS.filter(
      (item) => !item.allowedRoles || item.allowedRoles.includes("SUPER_ADMIN")
    ).map((item) => item.path);

    expect(superAdminPages.every((route) => permissionRoutes.includes(route))).toBe(true);
  });
});
