import type {
  PaymentAdminRequest,
  PaymentStatus,
} from "@/api/buyRequestsApi";

export type BuyRequest = PaymentAdminRequest;
export type BuyRequestStatus = PaymentStatus;
export type BuyRequestTab = "ALL" | "PENDING" | "APPROVED" | "REJECTED";
export type PaymentChannel = "BKASH" | "NAGAD" | "ROCKET" | "UPAY";

export const CHANNEL_LABEL: Record<PaymentChannel, string> = {
  BKASH: "bKash",
  NAGAD: "Nagad",
  ROCKET: "Rocket",
  UPAY: "Upay",
};

export function getPaymentUserName(request: BuyRequest): string {
  return typeof request.user === "string" ? request.user : request.user.name ?? "Unknown user";
}

export function getPaymentUserId(request: BuyRequest): string {
  return typeof request.user === "string" ? "" : request.user._id ?? "";
}

export function getPaymentPackageName(request: BuyRequest): string {
  if (typeof request.package === "string") return request.package;
  return request.package.name ?? "Diamond package";
}

export function paymentStatusForTab(tab: BuyRequestTab): PaymentStatus | undefined {
  switch (tab) {
    case "PENDING":
      return "pending";
    case "APPROVED":
      return "success";
    case "REJECTED":
      return "failed";
    default:
      return undefined;
  }
}

export function formatBdt(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-US")}`;
}
