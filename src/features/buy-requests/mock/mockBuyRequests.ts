import {
  BuyRequest,
  PaymentChannel,
  PaymentChannelDetails,
} from "../types/buyRequest.types";

const INITIAL_REQUESTS: BuyRequest[] = [
  {
    id: "br-01",
    reference: "BR-2401",
    userId: "usr-01",
    userCode: "USR-1001",
    userName: "Farhan Ahmed",
    packageId: "pkg-05",
    packageName: "Nova",
    diamonds: 3500,
    priceBdt: 1099,
    channel: "BKASH",
    senderNumber: "01712345678",
    transactionId: "BKH8F2K9A1C",
    status: "pending",
    submittedAt: "2026-11-17T07:40:00Z",
  },
  {
    id: "br-02",
    reference: "BR-2402",
    userId: "usr-14",
    userCode: "USR-1044",
    userName: "Nusrat Jahan",
    packageId: "pkg-03",
    packageName: "Glow",
    diamonds: 700,
    priceBdt: 269,
    channel: "NAGAD",
    senderNumber: "01816778899",
    transactionId: "NGD44KQ18P",
    status: "pending",
    submittedAt: "2026-11-17T07:05:00Z",
  },
  {
    id: "br-03",
    reference: "BR-2403",
    userId: "usr-22",
    userCode: "USR-1088",
    userName: "Rafiq Islam",
    packageId: "pkg-06",
    packageName: "Orbit",
    diamonds: 8000,
    priceBdt: 2379,
    channel: "ROCKET",
    senderNumber: "01614445566",
    transactionId: "RKT90LM22X",
    status: "pending",
    submittedAt: "2026-11-17T06:22:00Z",
  },
  {
    id: "br-04",
    reference: "BR-2404",
    userId: "usr-31",
    userCode: "USR-1112",
    userName: "Mitu Akter",
    packageId: "pkg-01",
    packageName: "Spark",
    diamonds: 100,
    priceBdt: 49,
    channel: "UPAY",
    senderNumber: "01309881234",
    transactionId: "UPY17CD883",
    status: "pending",
    submittedAt: "2026-11-17T05:48:00Z",
  },
  {
    id: "br-05",
    reference: "BR-2405",
    userId: "usr-18",
    userCode: "USR-1020",
    userName: "Sabbir Hossain",
    packageId: "pkg-07",
    packageName: "Crown",
    diamonds: 18000,
    priceBdt: 4799,
    channel: "BKASH",
    senderNumber: "01913456780",
    transactionId: "BKH22PA91Q",
    status: "pending",
    submittedAt: "2026-11-17T04:15:00Z",
  },
  {
    id: "br-06",
    reference: "BR-2406",
    userId: "usr-08",
    userCode: "USR-1008",
    userName: "Ayesha Rahman",
    packageId: "pkg-12",
    packageName: "Prime",
    diamonds: 12000,
    priceBdt: 3599,
    channel: "BKASH",
    senderNumber: "01755667788",
    transactionId: "BKH10ZZ441",
    status: "approved",
    submittedAt: "2026-11-16T18:20:00Z",
    reviewedAt: "2026-11-16T18:36:00Z",
  },
  {
    id: "br-07",
    reference: "BR-2407",
    userId: "usr-11",
    userCode: "USR-1033",
    userName: "Tanvir Hasan",
    packageId: "pkg-04",
    packageName: "Wave",
    diamonds: 1500,
    priceBdt: 599,
    channel: "NAGAD",
    senderNumber: "01822334455",
    transactionId: "NGD77HH120",
    status: "approved",
    submittedAt: "2026-11-16T15:02:00Z",
    reviewedAt: "2026-11-16T15:18:00Z",
  },
  {
    id: "br-08",
    reference: "BR-2408",
    userId: "usr-16",
    userCode: "USR-1066",
    userName: "Lima Chowdhury",
    packageId: "pkg-08",
    packageName: "Vault",
    diamonds: 40000,
    priceBdt: 9999,
    channel: "BKASH",
    senderNumber: "01670001122",
    transactionId: "BKH55VV903",
    status: "approved",
    submittedAt: "2026-11-16T11:40:00Z",
    reviewedAt: "2026-11-16T12:05:00Z",
  },
  {
    id: "br-09",
    reference: "BR-2409",
    userId: "usr-19",
    userCode: "USR-1091",
    userName: "Imran Kabir",
    packageId: "pkg-02",
    packageName: "Pulse",
    diamonds: 300,
    priceBdt: 129,
    channel: "BKASH",
    senderNumber: "01788990011",
    transactionId: "BKH00BAD12",
    status: "rejected",
    submittedAt: "2026-11-16T09:12:00Z",
    reviewedAt: "2026-11-16T09:27:00Z",
    rejectReason: "Transaction ID does not match a ৳129 payment.",
  },
  {
    id: "br-10",
    reference: "BR-2410",
    userId: "usr-27",
    userCode: "USR-1120",
    userName: "Shila Begum",
    packageId: "pkg-11",
    packageName: "Mini",
    diamonds: 50,
    priceBdt: 29,
    channel: "ROCKET",
    senderNumber: "01990008877",
    transactionId: "RKT61QQ208",
    status: "rejected",
    submittedAt: "2026-11-15T20:05:00Z",
    reviewedAt: "2026-11-15T20:22:00Z",
    rejectReason: "Sender number does not match the Rocket payment.",
  },
  {
    id: "br-11",
    reference: "BR-2411",
    userId: "usr-21",
    userCode: "USR-1077",
    userName: "Mehjabin Noor",
    packageId: "pkg-05",
    packageName: "Nova",
    diamonds: 3500,
    priceBdt: 1099,
    channel: "NAGAD",
    senderNumber: "01844556677",
    transactionId: "NGD19MM774",
    status: "pending",
    submittedAt: "2026-11-17T03:33:00Z",
  },
  {
    id: "br-12",
    reference: "BR-2412",
    userId: "usr-15",
    userCode: "USR-1055",
    userName: "Karim Uddin",
    packageId: "pkg-03",
    packageName: "Glow",
    diamonds: 700,
    priceBdt: 269,
    channel: "UPAY",
    senderNumber: "01366778899",
    transactionId: "UPY88KL441",
    status: "approved",
    submittedAt: "2026-11-15T16:18:00Z",
    reviewedAt: "2026-11-15T16:40:00Z",
  },
  {
    id: "br-13",
    reference: "BR-2413",
    userId: "usr-33",
    userCode: "USR-1134",
    userName: "Rafiul Islam",
    packageId: "pkg-06",
    packageName: "Orbit",
    diamonds: 8000,
    priceBdt: 2379,
    channel: "BKASH",
    senderNumber: "01733221100",
    transactionId: "BKH73TR550",
    status: "pending",
    submittedAt: "2026-11-17T02:10:00Z",
  },
  {
    id: "br-14",
    reference: "BR-2414",
    userId: "usr-36",
    userCode: "USR-1140",
    userName: "Nabila Sultana",
    packageId: "pkg-01",
    packageName: "Spark",
    diamonds: 100,
    priceBdt: 49,
    channel: "NAGAD",
    senderNumber: "01811112233",
    transactionId: "NGD44KQ18P",
    status: "rejected",
    submittedAt: "2026-11-15T13:02:00Z",
    reviewedAt: "2026-11-15T13:20:00Z",
    rejectReason: "This transaction ID was already used on another request.",
  },
];

const channelCopy = (
  channelName: string,
  number: string
): Omit<PaymentChannelDetails, "channel"> => ({
  receiveNumber: number,
  amountSignal:
    "আপনি যদি টাকার পরিমাণ পরিবর্তন করেন, ডায়মন্ড ক্রেডিট পাবেন না। প্যাকেজের সেল প্রাইস ঠিক যে টাকা, সেই টাকাই পাঠান।",
  paymentSignal: `এই ${channelName} নাম্বারে শুধুমাত্র সেন্ড মানি গ্রহণ করা হয়।`,
  warningOne: "লেনদেন আইডি সঠিকভাবে দিন। ভুল আইডি হলে ডায়মন্ড যোগ হবে না।",
  warningTwo: `শুধু এই ${channelName} নাম্বারে সেন্ড মানি করুন। অন্য ওয়ালেটে টাকা পাঠালে ফেরত নেই।`,
  statusNote: "Verification can take up to 12 hours.",
});

const INITIAL_DETAILS: PaymentChannelDetails[] = [
  { channel: "BKASH", ...channelCopy("bKash", "01743689691") },
  { channel: "NAGAD", ...channelCopy("Nagad", "01819223344") },
  { channel: "ROCKET", ...channelCopy("Rocket", "01617889900") },
  { channel: "UPAY", ...channelCopy("Upay", "01324567890") },
];

let requests: BuyRequest[] = INITIAL_REQUESTS.map((request) => ({ ...request }));
let paymentDetails: PaymentChannelDetails[] = INITIAL_DETAILS.map((detail) => ({ ...detail }));

export function getBuyRequests(): BuyRequest[] {
  return requests.map((request) => ({ ...request }));
}

export function createBuyRequest(
  input: Omit<BuyRequest, "id" | "reference" | "status" | "submittedAt">
): BuyRequest {
  const maxRef = requests.reduce((highest, r) => {
    const val = Number(r.reference.replace("BR-", ""));
    return Number.isFinite(val) ? Math.max(highest, val) : highest;
  }, 2400);

  const created: BuyRequest = {
    id: `br-${Date.now()}`,
    reference: `BR-${maxRef + 1}`,
    ...input,
    status: "pending",
    submittedAt: new Date().toISOString(),
  };

  requests = [created, ...requests];
  return { ...created };
}

export function approveBuyRequest(id: string): BuyRequest {
  const current = requests.find((request) => request.id === id);
  if (!current) throw new Error("Request not found.");
  if (current.status !== "pending") throw new Error("This request is already reviewed.");

  const updated: BuyRequest = {
    ...current,
    status: "approved",
    reviewedAt: new Date().toISOString(),
    rejectReason: undefined,
  };
  requests = requests.map((request) => (request.id === id ? updated : request));
  return { ...updated };
}

export function rejectBuyRequest(id: string, reason: string): BuyRequest {
  const current = requests.find((request) => request.id === id);
  if (!current) throw new Error("Request not found.");
  if (current.status !== "pending") throw new Error("This request is already reviewed.");

  const updated: BuyRequest = {
    ...current,
    status: "rejected",
    reviewedAt: new Date().toISOString(),
    rejectReason: reason.trim(),
  };
  requests = requests.map((request) => (request.id === id ? updated : request));
  return { ...updated };
}

export function getPaymentDetails(): PaymentChannelDetails[] {
  return paymentDetails.map((detail) => ({ ...detail }));
}

export function savePaymentDetails(channel: PaymentChannel, input: Omit<PaymentChannelDetails, "channel">): void {
  paymentDetails = paymentDetails.map((detail) =>
    detail.channel === channel ? { channel, ...input } : detail
  );
}
