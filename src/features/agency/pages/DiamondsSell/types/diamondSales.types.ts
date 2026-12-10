export type PaymentChannel = "BKASH" | "NAGAD" | "ROCKET" | "UPAY";

export const PAYMENT_CHANNEL_LABEL: Record<PaymentChannel, string> = {
  BKASH: "bKash",
  NAGAD: "Nagad",
  ROCKET: "Rocket",
  UPAY: "Upay",
};

export type RecipientType = "HOST" | "USER";

export type SalePaymentMethod =
  | "CASH"
  | "BKASH"
  | "NAGAD"
  | "BANK_TRANSFER"
  | "INCENTIVE_GIFT";

export interface AgencyDiamondStats {
  availableStock: number;
  totalPurchased: number;
  totalSold: number;
  totalRevenueBdt: number;
  totalWholesaleCostBdt: number;
  totalProfitBdt: number;
  pendingPurchaseCount: number;
}

export interface AgencySaleRecord {
  id: string;
  reference: string;
  agencyId: string;
  recipientId: string;
  recipientCode: string;
  recipientName: string;
  recipientUsername: string;
  recipientAvatar: string;
  recipientType: RecipientType;
  diamonds: number;
  wholesaleCostBdt: number;
  sellingPriceBdt: number;
  profitBdt: number;
  paymentMethod: SalePaymentMethod;
  note?: string;
  createdAt: string;
}

export interface AgencyPurchaseOrder {
  id: string;
  reference: string;
  agencyId: string;
  packageId: string;
  packageName: string;
  diamonds: number;
  priceBdt: number;
  channel: PaymentChannel;
  senderNumber: string;
  transactionId: string;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
  reviewedAt?: string;
}

export interface DiamondTransferInput {
  recipientType: RecipientType;
  recipientId: string;
  diamonds: number;
  sellingRatePer100: number; // e.g. 55 BDT per 100 diamonds
  paymentMethod: SalePaymentMethod;
  note?: string;
}

export interface BuyPackageInput {
  packageId: string;
  channel: PaymentChannel;
  senderNumber: string;
  transactionId: string;
  instantCreditDemo?: boolean;
}

export const PAYMENT_METHOD_LABEL: Record<SalePaymentMethod, string> = {
  CASH: "Cash in Hand",
  BKASH: "bKash MFS",
  NAGAD: "Nagad MFS",
  BANK_TRANSFER: "Bank Transfer",
  INCENTIVE_GIFT: "Agency Stream Incentive",
};
