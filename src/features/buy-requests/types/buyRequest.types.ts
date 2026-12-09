import type {
  PaymentAdminRequest,
  PaymentMethodRef,
  PaymentStatus,
} from "@/api/buyRequestsApi";

export type BuyRequest = PaymentAdminRequest;
export type BuyRequestStatus = PaymentStatus;
export type BuyRequestTab = "ALL" | "PENDING" | "APPROVED" | "FAILED";

export function getPaymentUserName(request: BuyRequest): string {
  return typeof request.user === "string" ? request.user : request.user.name ?? "Unknown user";
}

export function getPaymentUserId(request: BuyRequest): string {
  return typeof request.user === "string" ? request.user : request.user._id ?? "";
}

export function getPaymentPackageName(request: BuyRequest): string {
  if (typeof request.package === "string") return request.package;
  return request.package.name ?? "Diamond package";
}

export function getPaymentMethodLabel(method: PaymentMethodRef | string): string {
  if (typeof method === "string") return method;
  return method.label ?? method.name ?? "Payment method";
}

export function getPaymentMethodPhone(method: PaymentMethodRef | string): string {
  return typeof method === "string" ? "" : method.phoneNumber ?? "";
}

export function paymentStatusForTab(tab: BuyRequestTab): PaymentStatus | undefined {
  switch (tab) {
    case "PENDING":
      return "pending";
    case "APPROVED":
      return "success";
    case "FAILED":
      return "failed";
    default:
      return undefined;
  }
}

export function formatBdt(amount: number): string {
  if (!Number.isFinite(amount)) return "৳—";
  return `৳${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(amount)}`;
}
