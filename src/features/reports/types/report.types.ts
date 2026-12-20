export type ReportStatus = "PENDING" | "RESOLVED" | "DISMISSED";
export type ReportTargetType = "USER" | "LIVE" | "LIVE_COMMENT" | "MESSAGE";
export type ReportReason =
  | "ABUSE"
  | "HARASSMENT"
  | "NUDITY"
  | "SPAM"
  | "SCAM"
  | "HATE_SPEECH"
  | "VIOLENCE"
  | "UNDERAGE"
  | "OTHER";
export type ReportAction = "WARNED" | "CONTENT_REMOVED" | "LIVE_ENDED" | "SUSPENDED" | "BANNED";
export type ReportTab = "ALL" | ReportStatus;

export interface ReportPerson {
  _id: string;
  name: string;
  email?: string | null;
  profile?: string | null;
  role?: string | null;
  isBanned?: boolean;
}

export interface ReportEvidence {
  text?: string | null;
  image?: string | { url?: string; mimeType?: string } | null;
  audio?: string | { url?: string; mimeType?: string } | null;
  liveTitle?: string | null;
  [key: string]: unknown;
}

export interface ReportAdmin {
  _id?: string;
  name: string;
  email?: string | null;
}

export interface ReportRecord {
  reportId: string;
  targetType: ReportTargetType;
  targetId: string;
  liveId?: string | null;
  chatId?: string | null;
  reason: ReportReason;
  description?: string | null;
  evidence?: ReportEvidence | null;
  status: ReportStatus;
  action?: ReportAction | null;
  durationDays?: number | null;
  adminNote?: string | null;
  reporter: ReportPerson;
  reportedUser: ReportPerson;
  resolvedBy?: ReportAdmin | null;
  resolvedAt?: string | null;
  createdAt: string;
}

export interface ReportTargetDetails {
  exists?: boolean;
  live?: Record<string, unknown> | null;
  comment?: Record<string, unknown> | null;
  message?: Record<string, unknown> | null;
  [key: string]: unknown;
}

export interface ReportDetails extends ReportRecord {
  target?: ReportTargetDetails | null;
  allowedActions: ReportAction[];
  sameTargetPending: number;
  relatedClosed?: number;
  result?: unknown;
  reportedUserHistory?: {
    totalReports?: number;
    PENDING?: number;
    RESOLVED?: number;
    DISMISSED?: number;
    recentModeration?: Array<Record<string, unknown>>;
  } | null;
}

export interface ReportsStats {
  total: number;
  byStatus: Record<ReportStatus, number>;
  pendingByTargetType: Partial<Record<ReportTargetType, number>>;
  pendingByReason: Partial<Record<ReportReason, number>>;
  createdToday: number;
  handledToday: number;
}

export interface ReportsPagination {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface ReportsListResponse {
  success: boolean;
  message?: string;
  data: ReportRecord[];
  pagination: ReportsPagination;
}

export interface ReportResponse {
  success: boolean;
  message?: string;
  data: ReportDetails;
}

export interface ReportsStatsResponse {
  success: boolean;
  message?: string;
  data: ReportsStats;
}

export interface ReportsQuery {
  status: ReportTab;
  targetType?: ReportTargetType | "";
  reason?: ReportReason | "";
  searchTerm?: string;
  reportedUserId?: string;
  reporterId?: string;
  liveId?: string;
  from?: string;
  to?: string;
  page: number;
  limit: number;
}

export interface ResolveReportBody {
  action: ReportAction;
  note?: string;
  durationDays?: number;
  applyToSameTarget: boolean;
}

export interface DismissReportBody {
  note?: string;
  applyToSameTarget: boolean;
}

export interface ReportsFilterState {
  searchTerm: string;
  tab: ReportTab;
  targetType: ReportTargetType | "";
  reason: ReportReason | "";
  page: number;
  limit: number;
}

export const REASON_LABEL: Record<ReportReason, string> = {
  ABUSE: "Abuse",
  HARASSMENT: "Harassment",
  NUDITY: "Nudity",
  SPAM: "Spam",
  SCAM: "Scam",
  HATE_SPEECH: "Hate speech",
  VIOLENCE: "Violence",
  UNDERAGE: "Underage",
  OTHER: "Other",
};

export const TARGET_LABEL: Record<ReportTargetType, string> = {
  USER: "Profile",
  LIVE: "Live stream",
  LIVE_COMMENT: "Live comment",
  MESSAGE: "Message",
};

export function adaptReportRecord(record: ReportRecord): ReportRecord {
  return {
    ...record,
    reportId: record.reportId || (record as ReportRecord & { _id?: string })._id || "",
    evidence: record.evidence ?? {},
  };
}

export function adaptReportDetails(details: ReportDetails): ReportDetails {
  return {
    ...adaptReportRecord(details),
    allowedActions: details.allowedActions ?? [],
    sameTargetPending: details.sameTargetPending ?? 0,
  };
}
