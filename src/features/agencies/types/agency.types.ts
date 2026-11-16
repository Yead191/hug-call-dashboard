import {
  AgencyEntity,
  AgencyAccountStatus,
  VerificationStatus,
  DocumentType,
} from "@/features/shared/types";

export type AgencyListTab = "all" | "pending_verification" | "active" | "suspended_banned";

export interface AgencyFilterState {
  tab: AgencyListTab;
  search: string;
  accountStatus: "ALL" | AgencyAccountStatus;
  verificationStatus: "ALL" | VerificationStatus;
  registeredVia: "ALL" | "self" | "admin";
  sortBy: "newest" | "earnings" | "hosts" | "commission";
  page: number;
  limit: number;
}

export interface AgencyFormData {
  name: string;
  ownerName: string;
  email: string;
  phone: string;
  country: string;
  address?: string;
  logoUrl?: string;
  dateOfBirth?: string;
  commissionRate: number;
  password?: string;
  accountStatus: AgencyAccountStatus;
  documentType: DocumentType;
  documentImageUrl?: string;
  documentBackImageUrl?: string;
  verifyNow: boolean;
}

export interface AgencyTableColumnVisibility {
  agency: boolean;
  owner: boolean;
  hosts: boolean;
  earnings: boolean;
  commission: boolean;
  verification: boolean;
  status: boolean;
  registeredVia: boolean;
  createdAt: boolean;
}

export type { AgencyEntity };
