import { SupportTicket, TicketStatus } from "@/api/supportApi";
import { normalizeApiError } from "@/api/apiError";

export interface SupportAdminIdentity {
  id: string;
  role: string;
  canManageAllTickets?: boolean;
}

export function getSupportTicketActions(
  ticket: SupportTicket,
  admin: SupportAdminIdentity
) {
  const resolved = ticket.status === "RESOLVED";
  const canManageAllTickets = admin.role === "SUPER_ADMIN" || admin.canManageAllTickets === true;
  const canWork = canManageAllTickets || ticket.assignedTo?._id === admin.id;

  return {
    canAssign: canManageAllTickets && !resolved,
    canStart: canWork && ticket.status === "PENDING",
    canResolve: canWork && !resolved,
    canNote: canWork && !resolved,
  };
}

export function getSupportErrorMessage(error: unknown): string {
  const normalized = normalizeApiError(error);
  switch (normalized.errorType) {
    case "NOT_ASSIGNED":
      return "Assign this ticket to yourself first. Only the assigned admin can work on it.";
    case "TICKET_RESOLVED":
      return "This ticket has already been resolved and can no longer be changed.";
    case "STATUS_ALREADY_SET":
      return "This ticket is already in that status. Refresh the ticket to see its latest state.";
    case "ALREADY_ASSIGNED":
      return "This ticket is already assigned to you.";
    case "NOT_AN_ADMIN":
      return "Only an administrator can be assigned to a support ticket.";
    case "ADMIN_NOT_FOUND":
      return "The selected administrator was not found or is no longer active.";
    case "VALIDATION_ERROR":
      return normalized.message || "Please check the ticket details and try again.";
    default:
      return normalized.message;
  }
}

export function formatSupportDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatSupportRelativeDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  const timestamp = date.getTime();
  if (Number.isNaN(timestamp)) return "—";

  const elapsedSeconds = Math.round((timestamp - Date.now()) / 1000);
  const units: { max: number; seconds: number; unit: Intl.RelativeTimeFormatUnit }[] = [
    { max: 60, seconds: 1, unit: "second" },
    { max: 3600, seconds: 60, unit: "minute" },
    { max: 86400, seconds: 3600, unit: "hour" },
    { max: 604800, seconds: 86400, unit: "day" },
    { max: 2629800, seconds: 604800, unit: "week" },
    { max: 31557600, seconds: 2629800, unit: "month" },
    { max: Infinity, seconds: 31557600, unit: "year" },
  ];
  const elapsed = Math.abs(elapsedSeconds);
  const unit = units.find(({ max }) => elapsed < max) ?? units[units.length - 1];
  const amount = Math.round(elapsedSeconds / unit.seconds);
  return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(amount, unit.unit);
}

export function formatSupportStatus(status: TicketStatus): string {
  switch (status) {
    case "PENDING":
      return "Pending";
    case "IN_PROGRESS":
      return "In progress";
    case "RESOLVED":
      return "Resolved";
  }
}

export function getSupportAttachmentUrl(path: string, apiUrl: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const origin = apiUrl.replace(/\/api\/v1\/?$/, "").replace(/\/$/, "");
  return `${origin}/${path.replace(/^\/+/, "")}`;
}

export function formatSupportFileSize(size: number): string {
  if (!Number.isFinite(size) || size <= 0) return "Size unavailable";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}
