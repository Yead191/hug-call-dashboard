export type PaymentChannel = "BKASH" | "NAGAD" | "ROCKET" | "UPAY";
export type WithdrawalStatus = "pending" | "paid" | "rejected";
export type WithdrawalTab = "ALL" | "PENDING" | "PAID" | "REJECTED";
export type WithdrawalRole = "HOST" | "AGENCY";

export interface WithdrawalRequest {
  id: string;
  reference: string;
  requesterId: string;
  requesterCode: string;
  requesterName: string;
  role: WithdrawalRole;
  diamonds: number;
  amountBdt: number;
  channel: PaymentChannel;
  accountNumber: string;
  status: WithdrawalStatus;
  requestedAt: string;
  reviewedAt?: string;
  rejectReason?: string;
}

export interface WithdrawalSettings {
  exchangeNote: string;
  diamondsAmount: number;
  takaAmount: number;
  statusNote: string;
}

export interface WithdrawalFilterState {
  search: string;
  tab: WithdrawalTab;
  channel: PaymentChannel | "ALL";
  page: number;
  pageSize: number;
}

export const CHANNELS: PaymentChannel[] = ["BKASH", "NAGAD", "ROCKET", "UPAY"];

export const CHANNEL_LABEL: Record<PaymentChannel, string> = {
  BKASH: "bKash",
  NAGAD: "Nagad",
  ROCKET: "Rocket",
  UPAY: "Upay",
};

export const ROLE_LABEL: Record<WithdrawalRole, string> = {
  HOST: "Host",
  AGENCY: "Agency",
};

export function formatBdt(amount: number): string {
  if (!Number.isFinite(amount)) return "৳—";
  return `৳${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

export function takaForDiamonds(diamonds: number, settings: WithdrawalSettings): number {
  if (settings.diamondsAmount <= 0) return 0;
  return Math.round((diamonds * settings.takaAmount) / settings.diamondsAmount);
}
