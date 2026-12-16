import { formatDistanceToNow, isValid, parseISO } from "date-fns";
import type { AdminNotification } from "@/api/notificationsApi";
import { ROUTES } from "@/routes/routePaths";

const notificationTypes = new Set(["ADMIN", "CALL", "FOLLOW", "HOST", "AGENCY"]);
const notificationScreens = new Set([
  "RESERVATION",
  "CHAT",
  "CALL",
  "HOST",
  "FOLLOW",
  "AGENCY",
  "WALLET",
]);

export function isAdminNotification(value: unknown): value is AdminNotification {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const notification = value as Record<string, unknown>;
  return (
    typeof notification._id === "string" &&
    notification._id.length > 0 &&
    typeof notification.text === "string" &&
    notification.audience === "ADMIN" &&
    typeof notification.read === "boolean" &&
    typeof notification.createdAt === "string" &&
    Number.isFinite(Date.parse(notification.createdAt)) &&
    typeof notification.updatedAt === "string" &&
    Number.isFinite(Date.parse(notification.updatedAt)) &&
    (notification.referenceId === undefined || typeof notification.referenceId === "string") &&
    (notification.type === undefined ||
      (typeof notification.type === "string" && notificationTypes.has(notification.type))) &&
    (notification.screen === undefined ||
      (typeof notification.screen === "string" && notificationScreens.has(notification.screen)))
  );
}

export function getAdminNotificationDestination(
  notification: AdminNotification
): string | undefined {
  if (!notification.referenceId) return undefined;
  const referenceId = encodeURIComponent(notification.referenceId);

  if (notification.screen === "HOST") {
    return `${ROUTES.HOST_VERIFICATION}?user=${referenceId}`;
  }
  if (notification.screen === "AGENCY") {
    if (/ordered .* seller diamonds/i.test(notification.text)) {
      return `${ROUTES.AGENCY_SELLER_ORDERS}?order=${referenceId}`;
    }
    return ROUTES.AGENCY_DETAILS(referenceId);
  }

  return undefined;
}

export function formatAdminNotificationTime(value: string): string {
  const date = parseISO(value);
  return isValid(date) ? formatDistanceToNow(date, { addSuffix: true }) : "Date unavailable";
}
