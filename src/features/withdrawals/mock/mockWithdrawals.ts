import {
  PaymentChannel,
  WithdrawalRequest,
  WithdrawalRole,
  WithdrawalSettings,
} from "../types/withdrawal.types";

const INITIAL_SETTINGS: WithdrawalSettings = {
  exchangeNote: "Minimum withdraw is 100,000 diamonds.",
  diamondsAmount: 100000,
  takaAmount: 5000,
  statusNote: "Payouts are sent within 24 hours.",
};

const INITIAL_REQUESTS: WithdrawalRequest[] = [
  {
    id: "wd-01",
    reference: "WD-3101",
    requesterId: "hst-01",
    requesterCode: "HST-2041",
    requesterName: "Farhana Akter",
    role: "HOST",
    diamonds: 150000,
    amountBdt: 7500,
    channel: "BKASH",
    accountNumber: "01712349876",
    status: "pending",
    requestedAt: "2026-11-17T07:50:00Z",
  },
  {
    id: "wd-02",
    reference: "WD-3102",
    requesterId: "agn-04",
    requesterCode: "AGN-1004",
    requesterName: "Starlight Media",
    role: "AGENCY",
    diamonds: 400000,
    amountBdt: 20000,
    channel: "NAGAD",
    accountNumber: "01816770021",
    status: "pending",
    requestedAt: "2026-11-17T06:40:00Z",
  },
  {
    id: "wd-03",
    reference: "WD-3103",
    requesterId: "hst-08",
    requesterCode: "HST-2088",
    requesterName: "Rakib Hasan",
    role: "HOST",
    diamonds: 100000,
    amountBdt: 5000,
    channel: "ROCKET",
    accountNumber: "01614440098",
    status: "pending",
    requestedAt: "2026-11-17T05:15:00Z",
  },
  {
    id: "wd-04",
    reference: "WD-3104",
    requesterId: "hst-12",
    requesterCode: "HST-2112",
    requesterName: "Mitu Akter",
    role: "HOST",
    diamonds: 250000,
    amountBdt: 12500,
    channel: "UPAY",
    accountNumber: "01309881234",
    status: "pending",
    requestedAt: "2026-11-17T04:02:00Z",
  },
  {
    id: "wd-05",
    reference: "WD-3105",
    requesterId: "agn-01",
    requesterCode: "AGN-1001",
    requesterName: "Royal Stars",
    role: "AGENCY",
    diamonds: 800000,
    amountBdt: 40000,
    channel: "BKASH",
    accountNumber: "01913456001",
    status: "pending",
    requestedAt: "2026-11-17T02:28:00Z",
  },
  {
    id: "wd-06",
    reference: "WD-3106",
    requesterId: "hst-20",
    requesterCode: "HST-2020",
    requesterName: "Sabbir Hossain",
    role: "HOST",
    diamonds: 120000,
    amountBdt: 6000,
    channel: "NAGAD",
    accountNumber: "01822330045",
    status: "pending",
    requestedAt: "2026-11-16T21:10:00Z",
  },
  {
    id: "wd-07",
    reference: "WD-3107",
    requesterId: "hst-08b",
    requesterCode: "HST-2008",
    requesterName: "Ayesha Rahman",
    role: "HOST",
    diamonds: 200000,
    amountBdt: 10000,
    channel: "BKASH",
    accountNumber: "01755667788",
    status: "paid",
    requestedAt: "2026-11-16T15:20:00Z",
    reviewedAt: "2026-11-16T18:05:00Z",
  },
  {
    id: "wd-08",
    reference: "WD-3108",
    requesterId: "agn-02",
    requesterCode: "AGN-1002",
    requesterName: "Apex Talent",
    role: "AGENCY",
    diamonds: 500000,
    amountBdt: 25000,
    channel: "ROCKET",
    accountNumber: "01670004421",
    status: "paid",
    requestedAt: "2026-11-16T11:00:00Z",
    reviewedAt: "2026-11-16T14:30:00Z",
  },
  {
    id: "wd-09",
    reference: "WD-3109",
    requesterId: "hst-33",
    requesterCode: "HST-2033",
    requesterName: "Tanvir Hasan",
    role: "HOST",
    diamonds: 100000,
    amountBdt: 5000,
    channel: "NAGAD",
    accountNumber: "01844551109",
    status: "paid",
    requestedAt: "2026-11-15T19:40:00Z",
    reviewedAt: "2026-11-16T09:12:00Z",
  },
  {
    id: "wd-10",
    reference: "WD-3110",
    requesterId: "hst-66",
    requesterCode: "HST-2066",
    requesterName: "Lima Chowdhury",
    role: "HOST",
    diamonds: 180000,
    amountBdt: 9000,
    channel: "UPAY",
    accountNumber: "01366770019",
    status: "paid",
    requestedAt: "2026-11-15T16:05:00Z",
    reviewedAt: "2026-11-15T20:40:00Z",
  },
  {
    id: "wd-11",
    reference: "WD-3111",
    requesterId: "hst-91",
    requesterCode: "HST-2091",
    requesterName: "Imran Kabir",
    role: "HOST",
    diamonds: 90000,
    amountBdt: 4500,
    channel: "BKASH",
    accountNumber: "01788990011",
    status: "rejected",
    requestedAt: "2026-11-15T12:18:00Z",
    reviewedAt: "2026-11-15T12:40:00Z",
    rejectReason: "Below the 100,000 diamond minimum. Diamonds stay on the account.",
  },
  {
    id: "wd-12",
    reference: "WD-3112",
    requesterId: "agn-06",
    requesterCode: "AGN-1006",
    requesterName: "Night Owl",
    role: "AGENCY",
    diamonds: 300000,
    amountBdt: 15000,
    channel: "NAGAD",
    accountNumber: "01811110077",
    status: "rejected",
    requestedAt: "2026-11-15T09:05:00Z",
    reviewedAt: "2026-11-15T10:12:00Z",
    rejectReason: "Nagad number does not match the agency owner.",
  },
  {
    id: "wd-13",
    reference: "WD-3113",
    requesterId: "hst-40",
    requesterCode: "HST-2140",
    requesterName: "Nabila Sultana",
    role: "HOST",
    diamonds: 100000,
    amountBdt: 5000,
    channel: "ROCKET",
    accountNumber: "01990001234",
    status: "rejected",
    requestedAt: "2026-11-14T18:22:00Z",
    reviewedAt: "2026-11-14T19:01:00Z",
    rejectReason: "Rocket number is not on this host profile.",
  },
  {
    id: "wd-14",
    reference: "WD-3114",
    requesterId: "agn-001",
    requesterCode: "DRM-001",
    requesterName: "Dream Agency",
    role: "AGENCY",
    diamonds: 250000,
    amountBdt: 10000,
    channel: "BKASH",
    accountNumber: "01711000222",
    status: "paid",
    requestedAt: "2026-11-10T09:00:00Z",
    reviewedAt: "2026-11-10T15:20:00Z",
  },
  {
    id: "wd-15",
    reference: "WD-3115",
    requesterId: "agn-001",
    requesterCode: "DRM-001",
    requesterName: "Dream Agency",
    role: "AGENCY",
    diamonds: 50000,
    amountBdt: 2000,
    channel: "NAGAD",
    accountNumber: "01811000222",
    status: "rejected",
    requestedAt: "2026-11-12T08:10:00Z",
    reviewedAt: "2026-11-12T11:00:00Z",
    rejectReason: "Nagad number does not match the agency owner. The taka stayed available.",
  },
];

let requests: WithdrawalRequest[] = INITIAL_REQUESTS.map((request) => ({ ...request }));
let settings: WithdrawalSettings = { ...INITIAL_SETTINGS };

export function getWithdrawals(): WithdrawalRequest[] {
  return requests.map((request) => ({ ...request }));
}

export function getWithdrawalSettings(): WithdrawalSettings {
  return { ...settings };
}

export function saveWithdrawalSettings(next: WithdrawalSettings): WithdrawalSettings {
  settings = { ...next };
  return { ...settings };
}

export function markWithdrawalPaid(id: string): WithdrawalRequest {
  const current = requests.find((request) => request.id === id);
  if (!current) throw new Error("Request not found.");
  if (current.status !== "pending") throw new Error("This request is already reviewed.");

  const updated: WithdrawalRequest = {
    ...current,
    status: "paid",
    reviewedAt: new Date().toISOString(),
    rejectReason: undefined,
  };
  requests = requests.map((request) => (request.id === id ? updated : request));
  return { ...updated };
}

export interface CreateWithdrawalInput {
  requesterId: string;
  requesterCode: string;
  requesterName: string;
  role: WithdrawalRole;
  diamonds: number;
  amountBdt: number;
  channel: PaymentChannel;
  accountNumber: string;
}

export function createWithdrawal(input: CreateWithdrawalInput): WithdrawalRequest {
  const open = requests.find(
    (request) => request.requesterId === input.requesterId && request.status === "pending"
  );
  if (open) throw new Error("You already have a withdrawal waiting on admin.");

  const nextNumber =
    requests.reduce((max, request) => {
      const value = Number(request.reference.replace(/\D/g, ""));
      return Number.isFinite(value) ? Math.max(max, value) : max;
    }, 3100) + 1;

  const created: WithdrawalRequest = {
    id: `wd-${Date.now()}`,
    reference: `WD-${nextNumber}`,
    requesterId: input.requesterId,
    requesterCode: input.requesterCode,
    requesterName: input.requesterName,
    role: input.role,
    diamonds: input.diamonds,
    amountBdt: input.amountBdt,
    channel: input.channel,
    accountNumber: input.accountNumber,
    status: "pending",
    requestedAt: new Date().toISOString(),
  };
  requests = [created, ...requests];
  return { ...created };
}

export function rejectWithdrawal(id: string, reason: string): WithdrawalRequest {
  const current = requests.find((request) => request.id === id);
  if (!current) throw new Error("Request not found.");
  if (current.status !== "pending") throw new Error("This request is already reviewed.");

  const updated: WithdrawalRequest = {
    ...current,
    status: "rejected",
    reviewedAt: new Date().toISOString(),
    rejectReason: reason.trim(),
  };
  requests = requests.map((request) => (request.id === id ? updated : request));
  return { ...updated };
}
