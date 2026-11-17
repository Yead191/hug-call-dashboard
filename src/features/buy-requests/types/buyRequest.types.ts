export type PaymentChannel = "BKASH" | "NAGAD" | "ROCKET" | "UPAY";
export type BuyRequestStatus = "pending" | "approved" | "rejected";
export type BuyRequestTab = "ALL" | "PENDING" | "APPROVED" | "REJECTED";

export interface BuyRequest {
  id: string;
  reference: string;
  userId: string;
  userCode: string;
  userName: string;
  packageId: string;
  packageName: string;
  diamonds: number;
  priceBdt: number;
  channel: PaymentChannel;
  senderNumber: string;
  transactionId: string;
  status: BuyRequestStatus;
  submittedAt: string;
  reviewedAt?: string;
  rejectReason?: string;
}

export interface PaymentChannelDetails {
  channel: PaymentChannel;
  receiveNumber: string;
  amountSignal: string;
  paymentSignal: string;
  warningOne: string;
  warningTwo: string;
  statusNote: string;
}

export interface BuyRequestFilterState {
  search: string;
  tab: BuyRequestTab;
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

export function formatBdt(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-US")}`;
}
