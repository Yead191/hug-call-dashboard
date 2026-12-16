import { describe, expect, it } from "vitest";
import type { AdminNotification } from "@/api/notificationsApi";
import { getAdminNotificationDestination, isAdminNotification } from "./utils";

const notification: AdminNotification = {
  _id: "notice-1",
  text: "Rahim applied for host verification.",
  audience: "ADMIN",
  type: "HOST",
  screen: "HOST",
  referenceId: "user-1",
  read: false,
  createdAt: "2026-12-16T10:00:00.000Z",
  updatedAt: "2026-12-16T10:00:00.000Z",
};

describe("admin notification helpers", () => {
  it("accepts valid admin feed entries and rejects malformed socket payloads", () => {
    expect(isAdminNotification(notification)).toBe(true);
    expect(isAdminNotification({ ...notification, audience: "USER" })).toBe(false);
    expect(isAdminNotification({ ...notification, createdAt: "invalid" })).toBe(false);
  });

  it("routes host, agency, and seller-order notifications to their matching workflows", () => {
    expect(getAdminNotificationDestination(notification)).toBe(
      "/host-verification?user=user-1"
    );
    expect(
      getAdminNotificationDestination({
        ...notification,
        type: "AGENCY",
        screen: "AGENCY",
        referenceId: "agency-1",
        text: "Rahim applied for an agency (Star Agency).",
      })
    ).toBe("/agencies/agency-1");
    expect(
      getAdminNotificationDestination({
        ...notification,
        type: "AGENCY",
        screen: "AGENCY",
        referenceId: "order-1",
        text: "Star Agency ordered 90000 seller diamonds.",
      })
    ).toBe("/agency-admin/seller-orders?order=order-1");
  });

  it("does not produce a destination when a notification lacks its target ID", () => {
    expect(
      getAdminNotificationDestination({ ...notification, referenceId: undefined })
    ).toBeUndefined();
  });
});
