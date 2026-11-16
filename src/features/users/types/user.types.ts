export type UserAccountStatus = "active" | "suspended" | "banned";
export type UserGender = "male" | "female" | "other";
export type UserRiskTier = "NORMAL" | "MONITORED" | "HIGH_RISK" | "VIP";

export type UserListTab = "ALL" | "ACTIVE" | "SUSPENDED" | "BANNED" | "UNVERIFIED_EMAIL";

export interface UserDeviceInfo {
  os: string;
  appVersion: string;
  ipAddress: string;
}

export interface UserEntity {
  id: string;
  userCode: string;
  fullName: string;
  username: string;
  avatarUrl: string;
  avatarFlagged?: boolean;
  email: string;
  isEmailVerified: boolean;
  phone: string;
  country: string;
  city: string;
  gender: UserGender;
  dateOfBirth: string; // YYYY-MM-DD
  age: number;
  bio?: string;
  riskTier: UserRiskTier;
  internalNotes?: string;
  availableDiamonds: number;
  spentDiamonds: number;
  purchasedDiamonds: number;
  gaveCallCount: number;
  reportCount: number;
  accountStatus: UserAccountStatus;
  suspensionDurationDays?: number;
  suspensionReason?: string;
  suspendedAt?: string;
  banReason?: string;
  bannedAt?: string;
  sessionsRevokedAt?: string;
  registeredAt: string;
  lastActiveAt: string;
  deviceInfo?: UserDeviceInfo;
}

export interface UserFilterState {
  search: string;
  tab: UserListTab;
  status: UserAccountStatus | "ALL";
  emailVerified: "ALL" | "VERIFIED" | "UNVERIFIED";
  riskTier: UserRiskTier | "ALL";
  country: string;
  gender: UserGender | "ALL";
  sortBy:
    | "registeredAt"
    | "availableDiamonds"
    | "spentDiamonds"
    | "gaveCallCount"
    | "reportCount"
    | "fullName";
  sortOrder: "asc" | "desc";
  page: number;
  pageSize: number;
}

export interface UserColumnVisibility {
  user: boolean;
  contact: boolean;
  demographics: boolean;
  diamonds: boolean;
  activity: boolean;
  riskTier: boolean;
  emailVerified: boolean;
  status: boolean;
  registered: boolean;
  actions: boolean;
}

export type DiamondAdjustmentCategory =
  | "COMPENSATION"
  | "EVENT_REWARD"
  | "CHARGEBACK_REVERSAL"
  | "POLICY_PENALTY"
  | "ADMIN_CORRECTION"
  | "OTHER";

export interface AdjustDiamondsPayload {
  action: "CREDIT" | "DEBIT";
  amount: number;
  reasonCategory: DiamondAdjustmentCategory;
  adminNote: string;
  ticketReference?: string;
}

export interface UserModerationPayload {
  riskTier: UserRiskTier;
  internalNotes?: string;
  resetAvatar?: boolean;
  clearBio?: boolean;
  forceLogout?: boolean;
}

export interface UserCallRecord {
  id: string;
  hostId: string;
  hostName: string;
  hostUsername: string;
  hostAvatarUrl: string;
  hostCode: string;
  durationSeconds: number;
  diamondsSpent: number;
  status: "COMPLETED" | "MISSED" | "DROPPED";
  startedAt: string;
}

export interface UserWalletTransaction {
  id: string;
  type: "PURCHASE" | "CALL_EXPENSE" | "GIFT_SENT" | "REFUND" | "ADMIN_ADJUSTMENT";
  amountDiamonds: number;
  reference: string;
  status: "COMPLETED" | "PENDING" | "FAILED";
  createdAt: string;
  note?: string;
}

export interface UserReportRecord {
  id: string;
  reportId: string;
  reportedBy: string;
  reason: string;
  details?: string;
  status: "PENDING" | "INVESTIGATING" | "RESOLVED" | "DISMISSED";
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  createdAt: string;
}

export interface UserActivityLog {
  id: string;
  action: string;
  actorName: string;
  actorRole: string;
  description: string;
  ipAddress: string;
  timestamp: string;
  reason?: string;
  severity: "INFO" | "WARNING" | "CRITICAL";
}
