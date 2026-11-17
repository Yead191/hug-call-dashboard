export type ReportRole = "USER" | "HOST" | "AGENCY";
export type ReportReason =
  | "HARASSMENT"
  | "SEXUAL"
  | "SCAM"
  | "HATE"
  | "SPAM"
  | "FAKE_PROFILE"
  | "UNDERAGE";
export type ReportContext = "PROFILE" | "LIVE" | "MESSAGE" | "CALL" | "PARTY";
export type ReportStatus = "open" | "warned" | "suspended" | "banned" | "dismissed";
export type ReportTab = "ALL" | "OPEN" | "ACTION" | "DISMISSED";
export type ReportAction = "warn" | "suspend" | "ban" | "dismiss";
export type RestrictionLength = number | "permanent";

export const SUSPEND_LENGTHS = [1, 3, 7, 30] as const;
export const BAN_LENGTHS = [1, 3, 7, 30, "permanent"] as const;

export interface SafetyReport {
  id: string;
  reference: string;
  reporterId: string;
  reporterCode: string;
  reporterName: string;
  reporterRole: ReportRole;
  targetId: string;
  targetCode: string;
  targetName: string;
  targetRole: ReportRole;
  reason: ReportReason;
  context: ReportContext;
  message: string;
  status: ReportStatus;
  reportedAt: string;
  reviewedAt?: string;
  actionNote?: string;
  /** Set for suspend and timed bans. Omitted on a permanent ban. */
  restrictionDays?: number;
  /** When a timed suspend or ban ends. Backend can enforce this directly. */
  expiresAt?: string;
}

export interface ReportDecision {
  action: ReportAction;
  note: string;
  restrictionDays?: number;
}

export interface ReportFilterState {
  search: string;
  tab: ReportTab;
  targetRole: ReportRole | "ALL";
  page: number;
  pageSize: number;
}

export const REASON_LABEL: Record<ReportReason, string> = {
  HARASSMENT: "Harassment",
  SEXUAL: "Sexual content",
  SCAM: "Scam",
  HATE: "Hate speech",
  SPAM: "Spam",
  FAKE_PROFILE: "Fake profile",
  UNDERAGE: "Underage",
};

export const CONTEXT_LABEL: Record<ReportContext, string> = {
  PROFILE: "Profile",
  LIVE: "Live",
  MESSAGE: "Message",
  CALL: "Call",
  PARTY: "Party room",
};

export const ROLE_LABEL: Record<ReportRole, string> = {
  USER: "User",
  HOST: "Host",
  AGENCY: "Agency",
};

export const ACTION_STATUS: Record<Exclude<ReportAction, "dismiss">, ReportStatus> = {
  warn: "warned",
  suspend: "suspended",
  ban: "banned",
};

export function isActionStatus(status: ReportStatus): boolean {
  return status === "warned" || status === "suspended" || status === "banned";
}

export function restrictionLabel(days: number | null | undefined, status: ReportStatus): string | null {
  if (status !== "suspended" && status !== "banned") return null;
  if (days == null) return "Permanent";
  return days === 1 ? "1 day" : `${days} days`;
}

export function expiresAtFromDays(days: number, from = new Date()): string {
  const end = new Date(from);
  end.setDate(end.getDate() + days);
  return end.toISOString();
}
