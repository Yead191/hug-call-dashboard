import { describe, expect, it } from "vitest";
import { ADMIN_PERMISSION_GRANTS, ADMIN_PERMISSION_ROUTES } from "@/lib/pageGrants";
import { ADMIN_PERMISSION_KEYS } from "./config/adminPermissions";

describe("sub-admin permission mapping", () => {
  it("maps every backend permission to granular route access", () => {
    expect(new Set(ADMIN_PERMISSION_KEYS).size).toBe(ADMIN_PERMISSION_KEYS.length);
    for (const key of ADMIN_PERMISSION_KEYS) {
      expect(ADMIN_PERMISSION_GRANTS[key].length).toBeGreaterThan(0);
      expect(ADMIN_PERMISSION_ROUTES[key].length).toBeGreaterThan(0);
    }
    expect(ADMIN_PERMISSION_ROUTES.TASKS).toEqual(["/tasks"]);
  });

  it("does not grant admin management to any sub-admin permission", () => {
    const grantedRoutes = Object.values(ADMIN_PERMISSION_ROUTES).flat();
    expect(grantedRoutes).not.toContain("/sub-admins");
  });
});
