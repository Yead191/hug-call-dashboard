import {
  HostAccountStatus,
  VerificationStatus,
  HostType,
  DocumentType,
} from "@/features/shared/types";

export type HostListTab = "ALL" | "INDIVIDUAL" | "UNDER_AGENCY" | "PENDING_VERIFICATION";

export interface HostFilterState {
  search: string;
  tab: HostListTab;
  accountStatus: HostAccountStatus | "ALL";
  verificationStatus: VerificationStatus | "ALL";
  hostType: HostType | "ALL";
  agencyId: string;
  registeredVia: "ALL" | "mobile_app" | "agency" | "admin";
  sortBy: "joinedAt" | "totalEarningDiamonds" | "availableBalanceDiamonds" | "level" | "fullName";
  sortOrder: "asc" | "desc";
  page: number;
  pageSize: number;
}

export interface CreateHostFormData {
  fullName: string;
  username: string;
  phone: string;
  email: string;
  country: string;
  avatarUrl?: string;
  hostType: HostType;
  agencyId?: string;
  dateOfBirth?: string;
  documentType?: DocumentType;
  documentImageUrl?: string;
  documentBackImageUrl?: string;
  accountStatus: HostAccountStatus;
  verifyNowDirectly?: boolean;
}

export interface HostColumnVisibility {
  host: boolean;
  type: boolean;
  totalEarnings: boolean;
  availableBalance: boolean;
  level: boolean;
  calls: boolean;
  reports: boolean;
  verification: boolean;
  status: boolean;
  joined: boolean;
  actions: boolean;
}
