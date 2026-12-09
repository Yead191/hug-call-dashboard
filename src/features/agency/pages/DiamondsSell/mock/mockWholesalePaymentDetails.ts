import type { PaymentChannel } from "@/features/buy-requests/types/buyRequest.types";

interface WholesalePaymentDetails {
  channel: PaymentChannel;
  receiveNumber: string;
}

const paymentDetails: WholesalePaymentDetails[] = [
  { channel: "BKASH", receiveNumber: "01743689691" },
  { channel: "NAGAD", receiveNumber: "01819223344" },
  { channel: "ROCKET", receiveNumber: "01617889900" },
  { channel: "UPAY", receiveNumber: "01324567890" },
];

export function getWholesalePaymentDetails(): WholesalePaymentDetails[] {
  return paymentDetails.map((detail) => ({ ...detail }));
}
