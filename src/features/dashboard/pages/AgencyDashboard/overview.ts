export type AgencyRange = "7d" | "30d" | "month";

export interface AgencyHostRow {
  id: string;
  name: string;
  level: string;
  commissionBdt: number;
  online: boolean;
}

export interface AgencyActivityItem {
  id: string;
  title: string;
  detail: string;
  timeAgo: string;
}

export interface AgencyOverview {
  hosts: number;
  liveNow: number;
  diamondsSold: number;
  commissionBdt: number;
  withdrawableBdt: number;
  commissionRate: number;
  nextRate: number;
  tierTargetBdt: number;
  tierProgressBdt: number;
  lastMonthRewardBdt: number;
  chart: { label: string; amount: number }[];
  hostsTable: AgencyHostRow[];
  rewards: { label: string; amount: number }[];
  activity: AgencyActivityItem[];
  inviteLink: string;
}

const HOSTS: AgencyHostRow[] = [
  { id: "hst-01", name: "Farhana Akter", level: "LV 12", commissionBdt: 18400, online: true },
  { id: "hst-02", name: "Nabila Rahman", level: "LV 9", commissionBdt: 12650, online: true },
  { id: "hst-03", name: "Rafi Chowdhury", level: "LV 8", commissionBdt: 9800, online: false },
  { id: "hst-04", name: "Mitu Sultana", level: "LV 7", commissionBdt: 7420, online: true },
  { id: "hst-05", name: "Sadia Islam", level: "LV 6", commissionBdt: 5180, online: false },
];

const ACTIVITY: AgencyActivityItem[] = [
  { id: "a1", title: "Farhana Akter went live", detail: "Host · HST-2041", timeAgo: "2m ago" },
  { id: "a2", title: "Invite accepted", detail: "Nabila Rahman joined the roster", timeAgo: "18m ago" },
  { id: "a3", title: "Commission credited", detail: "৳1,240 from tonight's gifts", timeAgo: "1h ago" },
  { id: "a4", title: "Diamonds sold", detail: "12,000 diamonds to Rafi Chowdhury", timeAgo: "3h ago" },
  { id: "a5", title: "Withdrawal paid", detail: "৳25,000 sent to bKash", timeAgo: "Yesterday" },
];

const MONTH = [
  { label: "Week 1", amount: 21400 },
  { label: "Week 2", amount: 23100 },
  { label: "Week 3", amount: 24800 },
  { label: "Week 4", amount: 23100 },
];

const WEEK = [
  { label: "Week 1", amount: 14200 },
  { label: "Week 2", amount: 16800 },
  { label: "Week 3", amount: 19100 },
  { label: "Week 4", amount: 18300 },
];

const DAYS = [
  { label: "Mon", amount: 2400 },
  { label: "Tue", amount: 3100 },
  { label: "Wed", amount: 2800 },
  { label: "Thu", amount: 3600 },
  { label: "Fri", amount: 2200 },
  { label: "Sat", amount: 4100 },
  { label: "Sun", amount: 3200 },
];

export function getAgencyOverview(range: AgencyRange): AgencyOverview {
  const commissionBdt = range === "7d" ? 21400 : range === "30d" ? 68400 : 92400;
  const chart = range === "7d" ? DAYS : range === "30d" ? WEEK : MONTH;

  return {
    hosts: 48,
    liveNow: range === "7d" ? 11 : 14,
    diamondsSold: range === "7d" ? 42600 : range === "30d" ? 128400 : 186400,
    commissionBdt,
    withdrawableBdt: 25600,
    commissionRate: 8,
    nextRate: 10,
    tierTargetBdt: 500000,
    tierProgressBdt: 369000,
    lastMonthRewardBdt: 74200,
    chart,
    hostsTable: HOSTS,
    rewards: [
      { label: "Host commission", amount: Math.round(commissionBdt * 0.85) },
      { label: "Invite bonus", amount: Math.round(commissionBdt * 0.07) },
      { label: "Gift share", amount: commissionBdt - Math.round(commissionBdt * 0.85) - Math.round(commissionBdt * 0.07) },
    ],
    activity: ACTIVITY,
    inviteLink: "https://hugcall.com/join/dream-agency",
  };
}

export function formatBdt(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-US")}`;
}
