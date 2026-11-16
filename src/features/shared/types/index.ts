export type AgencyAccountStatus = "pending" | "active" | "suspended" | "banned";
export type HostAccountStatus = "pending" | "active" | "inactive" | "suspended" | "banned";

export type VerificationStatus =
  | "not_submitted"
  | "pending"
  | "approved"
  | "rejected"
  | "resubmission_required";

export type DocumentType = "NID" | "PASSPORT";

export type HostType = "INDIVIDUAL" | "UNDER_AGENCY";

export type RegistrationSource = "self" | "admin" | "mobile_app" | "agency";

export interface IdentityDocument {
  type: DocumentType;
  imageUrl: string;
  backImageUrl?: string;
  submittedAt?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
  resubmissionNotes?: string;
  status: VerificationStatus;
}

export interface WalletSummary {
  totalEarningDiamonds: number;
  totalCommissionDiamonds?: number;
  totalWithdrawalDiamonds: number;
  availableBalanceDiamonds: number;
}

export interface WalletTransaction {
  id: string;
  entityId: string;
  entityType: "AGENCY" | "HOST";
  type: "EARNING" | "COMMISSION" | "WITHDRAWAL" | "ADJUSTMENT";
  amountDiamonds: number;
  status: "COMPLETED" | "PENDING" | "FAILED" | "CANCELLED";
  reference: string;
  createdAt: string;
  note?: string;
}

export interface SharedActivityLog {
  id: string;
  entityId: string;
  entityType: "AGENCY" | "HOST";
  action: string;
  actorName: string;
  actorRole: string;
  description: string;
  ipAddress: string;
  timestamp: string;
  reason?: string;
  severity: "INFO" | "WARNING" | "CRITICAL";
}

export interface AgencyEntity {
  id: string;
  code: string;
  name: string;
  ownerName: string;
  email: string;
  phone: string;
  country: string;
  address?: string;
  logoUrl?: string;
  commissionRate: number; // percentage (e.g. 10 for 10%)
  totalEarningDiamonds: number;
  totalCommissionDiamonds: number;
  totalWithdrawalDiamonds: number;
  availableBalanceDiamonds: number;
  totalHosts: number;
  activeHosts: number;
  accountStatus: AgencyAccountStatus;
  verificationStatus: VerificationStatus;
  documentType?: DocumentType;
  documentImageUrl?: string;
  documentBackImageUrl?: string;
  dateOfBirth?: string;
  registeredVia: "self" | "admin";
  createdAt: string;
  lastActiveAt?: string;
  rejectionReason?: string;
  suspensionReason?: string;
  suspensionDurationDays?: number;
  banReason?: string;
}

export interface HostEntity {
  id: string;
  hostCode: string;
  fullName: string;
  username: string;
  avatarUrl: string;
  phone: string;
  email: string;
  country: string;
  dateOfBirth?: string;
  hostType: HostType;
  agencyId?: string;
  agencyName?: string;
  agencyCode?: string;
  level: number;
  isLive: boolean;
  totalStreams: number;
  totalEarningDiamonds: number;
  totalWithdrawalDiamonds: number;
  availableBalanceDiamonds: number;
  receivedCallsCount: number;
  receivedReportsCount: number;
  followersCount: number;
  liveHours: number;
  accountStatus: HostAccountStatus;
  verificationStatus: VerificationStatus;
  documentType?: DocumentType;
  documentImageUrl?: string;
  documentBackImageUrl?: string;
  registeredVia: "mobile_app" | "agency" | "admin";
  joinedAt: string;
  lastActiveAt?: string;
  rejectionReason?: string;
  suspensionReason?: string;
  suspensionDurationDays?: number;
  banReason?: string;
}

export interface HostCallRecord {
  id: string;
  callerUsername: string;
  callerAvatarUrl: string;
  durationSeconds: number;
  earnedDiamonds: number;
  status: "COMPLETED" | "MISSED" | "DROPPED";
  createdAt: string;
}

export interface HostReportRecord {
  id: string;
  reporterUsername: string;
  reason: string;
  details?: string;
  status: "PENDING" | "INVESTIGATING" | "RESOLVED" | "DISMISSED";
  severity: "LOW" | "MEDIUM" | "HIGH";
  createdAt: string;
  reportId: string;
}
