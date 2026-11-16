import { DocumentType, VerificationStatus } from "@/features/shared/types";

export type VerificationQueueTab = "ALL" | "AGENCY" | "HOST" | "UNDERAGE";

export interface VerificationQueueItem {
  id: string;
  entityType: "AGENCY" | "HOST";
  name: string;
  code: string;
  email: string;
  phone: string;
  avatarUrl: string;
  documentType?: DocumentType;
  documentImageUrl: string;
  documentBackImageUrl?: string;
  dateOfBirth?: string;
  isUnderage: boolean;
  age: number | null;
  submittedAt: string;
  status: VerificationStatus;
  rejectionReason?: string;
}
