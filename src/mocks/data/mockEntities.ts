export interface PlatformUserEntity {
  id: string;
  hugCallId: string;
  fullName: string;
  username: string;
  email: string;
  role: "USER" | "HOST" | "AGENCY_HOST";
  status: "ACTIVE" | "SUSPENDED" | "BANNED";
  diamondsBalance: number;
  beansBalance: number;
  level: number;
  agencyId?: string;
  agencyName?: string;
  profile: string;
  createdAt: string;
  lastActiveAt: string;
}

export interface HostEntity {
  id: string;
  userId: string;
  fullName: string;
  username: string;
  agencyId?: string;
  agencyName?: string;
  verificationStatus: "VERIFIED" | "PENDING" | "REJECTED";
  liveStatus: "ONLINE" | "OFFLINE" | "IN_PARTY";
  totalStreams: number;
  totalHoursStreamed: number;
  totalDiamondsEarned: number;
  followersCount: number;
  currentStreamId?: string;
  createdAt: string;
}

export interface AgencyEntity {
  id: string;
  name: string;
  code: string;
  managerName: string;
  managerEmail: string;
  status: "ACTIVE" | "SUSPENDED" | "UNDER_REVIEW";
  hostsCount: number;
  monthlyCommissionRate: number; // e.g. 15 (%)
  totalEarningsMinor: number; // Cents
  pendingSettlementMinor: number;
  diamondsSold: number;
  createdAt: string;
}

export interface WithdrawalEntity {
  id: string;
  reference: string;
  userId: string;
  userName: string;
  userRole: "HOST" | "AGENCY";
  amountMinor: number; // In cents
  currency: string;
  method: "BANK_TRANSFER" | "PAYPAL" | "CRYPTO_USDT";
  accountDetails: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "PAID";
  requestedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  notes?: string;
}

export interface BuyRequestEntity {
  id: string;
  reference: string;
  userId: string;
  userName: string;
  packageId: string;
  packageName: string;
  diamondsAmount: number;
  priceMinor: number;
  currency: string;
  paymentMethod: "BANK_TRANSFER" | "MANUAL_GATEWAY" | "CRYPTO";
  proofUrl?: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  submittedAt: string;
  reviewedAt?: string;
}

export interface ReportEntity {
  id: string;
  reference: string;
  reporterId: string;
  reporterName: string;
  targetId: string;
  targetName: string;
  targetType: "USER" | "HOST" | "STREAM" | "ROOM";
  reason: "HARASSMENT" | "NUDITY" | "FRAUD" | "HATE_SPEECH" | "UNDERAGE" | "SPAM";
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  status: "OPEN" | "INVESTIGATING" | "RESOLVED" | "DISMISSED";
  notes?: string;
  reportedAt: string;
}

export interface LiveStreamEntity {
  id: string;
  streamerId: string;
  streamerName: string;
  streamerAvatar: string;
  agencyId?: string;
  title: string;
  category: "MUSIC" | "GAMING" | "TALK_SHOW" | "CHATTING" | "DANCE";
  viewersCount: number;
  diamondsEarned: number;
  status: "LIVE" | "ENDED" | "TERMINATED";
  startedAt: string;
  thumbnailUrl: string;
}

export interface PartyRoomEntity {
  id: string;
  ownerId: string;
  ownerName: string;
  roomName: string;
  category: "PARTY" | "KARAOKE" | "DATING" | "GAMING";
  seatsCount: number;
  occupiedSeats: number;
  totalParticipants: number;
  status: "ACTIVE" | "CLOSED" | "MODERATED";
  diamondsCollected: number;
  createdAt: string;
}

export interface DiamondPackageEntity {
  id: string;
  name: string;
  diamonds: number;
  bonusDiamonds: number;
  priceMinor: number;
  currency: string;
  badge?: string;
  isActive: boolean;
  displayOrder: number;
}

export interface AuditLogEntity {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId: string;
  summary: string;
  timestamp: string;
  ipAddress?: string;
}

export interface NotificationEntity {
  id: string;
  title: string;
  message: string;
  type: "INFO" | "WARNING" | "SUCCESS" | "SECURITY";
  isRead: boolean;
  createdAt: string;
  link?: string;
}

// ----------------- Mock Data Records -----------------

export const INITIAL_USERS: PlatformUserEntity[] = [
  {
    id: "usr-001",
    hugCallId: "HG-982104",
    fullName: "Aria Thorne",
    username: "ariathorne",
    email: "aria.thorne@example.com",
    role: "AGENCY_HOST",
    status: "ACTIVE",
    diamondsBalance: 124500,
    beansBalance: 82000,
    level: 42,
    agencyId: "agn-001",
    agencyName: "Royal Stars Media",
    profile:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    createdAt: "2025-01-12T14:20:00Z",
    lastActiveAt: "2026-11-14T19:30:00Z",
  },
  {
    id: "usr-002",
    hugCallId: "HG-481923",
    fullName: "Liam Vance",
    username: "liamvance",
    email: "liam.vance@example.com",
    role: "HOST",
    status: "ACTIVE",
    diamondsBalance: 89000,
    beansBalance: 41000,
    level: 35,
    agencyId: "agn-002",
    agencyName: "Apex Talent Network",
    profile:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    createdAt: "2025-02-05T09:15:00Z",
    lastActiveAt: "2026-11-14T18:45:00Z",
  },
  {
    id: "usr-003",
    hugCallId: "HG-772189",
    fullName: "Chloe Zhang",
    username: "chloez",
    email: "chloe.z@example.com",
    role: "AGENCY_HOST",
    status: "ACTIVE",
    diamondsBalance: 245000,
    beansBalance: 180000,
    level: 56,
    agencyId: "agn-001",
    agencyName: "Royal Stars Media",
    profile:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    createdAt: "2025-02-20T11:00:00Z",
    lastActiveAt: "2026-11-14T19:50:00Z",
  },
  {
    id: "usr-004",
    hugCallId: "HG-129384",
    fullName: "Marcus Holloway",
    username: "marcush",
    email: "marcus.h@example.com",
    role: "USER",
    status: "SUSPENDED",
    diamondsBalance: 3200,
    beansBalance: 1500,
    level: 14,
    profile:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
    createdAt: "2025-03-10T16:40:00Z",
    lastActiveAt: "2026-11-12T10:00:00Z",
  },
  {
    id: "usr-005",
    hugCallId: "HG-664912",
    fullName: "Sophia Martinez",
    username: "sophiam",
    email: "sophia.m@example.com",
    role: "HOST",
    status: "ACTIVE",
    diamondsBalance: 175000,
    beansBalance: 98000,
    level: 48,
    agencyId: "agn-003",
    agencyName: "Nova Live Creators",
    profile:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    createdAt: "2025-03-25T13:20:00Z",
    lastActiveAt: "2026-11-14T19:10:00Z",
  },
  {
    id: "usr-006",
    hugCallId: "HG-339182",
    fullName: "David Sterling",
    username: "davidsterling",
    email: "david.s@example.com",
    role: "USER",
    status: "BANNED",
    diamondsBalance: 500,
    beansBalance: 0,
    level: 8,
    profile:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    createdAt: "2025-04-02T08:30:00Z",
    lastActiveAt: "2026-11-01T15:20:00Z",
  },
  {
    id: "usr-007",
    hugCallId: "HG-551290",
    fullName: "Maya Lin",
    username: "mayalin_live",
    email: "maya.lin@example.com",
    role: "AGENCY_HOST",
    status: "ACTIVE",
    diamondsBalance: 310000,
    beansBalance: 215000,
    level: 63,
    agencyId: "agn-001",
    agencyName: "Royal Stars Media",
    profile:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80",
    createdAt: "2025-04-18T10:45:00Z",
    lastActiveAt: "2026-11-14T20:05:00Z",
  },
];

export const INITIAL_AGENCIES: AgencyEntity[] = [
  {
    id: "agn-001",
    name: "Royal Stars Media",
    code: "ROYAL",
    managerName: "Elena Rostova",
    managerEmail: "agency@hugcall.com",
    status: "ACTIVE",
    hostsCount: 48,
    monthlyCommissionRate: 15,
    totalEarningsMinor: 14250000, // $142,500.00
    pendingSettlementMinor: 890000, // $8,900.00
    diamondsSold: 4850000,
    createdAt: "2025-01-05T09:00:00Z",
  },
  {
    id: "agn-002",
    name: "Apex Talent Network",
    code: "APEX",
    managerName: "Julian Hayes",
    managerEmail: "j.hayes@apextalent.io",
    status: "ACTIVE",
    hostsCount: 32,
    monthlyCommissionRate: 12,
    totalEarningsMinor: 9800000, // $98,000.00
    pendingSettlementMinor: 450000,
    diamondsSold: 3120000,
    createdAt: "2025-01-20T10:00:00Z",
  },
  {
    id: "agn-003",
    name: "Nova Live Creators",
    code: "NOVA",
    managerName: "Camila Ortiz",
    managerEmail: "camila@novalive.co",
    status: "ACTIVE",
    hostsCount: 26,
    monthlyCommissionRate: 14,
    totalEarningsMinor: 7600000,
    pendingSettlementMinor: 310000,
    diamondsSold: 2400000,
    createdAt: "2025-02-14T11:30:00Z",
  },
  {
    id: "agn-004",
    name: "Galaxy Streamers Club",
    code: "GALAXY",
    managerName: "Tariq Mansoor",
    managerEmail: "tariq@galaxystream.net",
    status: "SUSPENDED",
    hostsCount: 15,
    monthlyCommissionRate: 10,
    totalEarningsMinor: 3200000,
    pendingSettlementMinor: 0,
    diamondsSold: 980000,
    createdAt: "2025-03-01T15:00:00Z",
  },
];

export const INITIAL_WITHDRAWALS: WithdrawalEntity[] = [
  {
    id: "wth-101",
    reference: "WTH-2026-9021",
    userId: "usr-001",
    userName: "Aria Thorne",
    userRole: "HOST",
    amountMinor: 150000, // $1,500.00
    currency: "USD",
    method: "BANK_TRANSFER",
    accountDetails: "Chase Bank **** 4892 (SWIFT: CHASUS33)",
    status: "PENDING",
    requestedAt: "2026-11-14T15:20:00Z",
  },
  {
    id: "wth-102",
    reference: "WTH-2026-9020",
    userId: "usr-003",
    userName: "Chloe Zhang",
    userRole: "HOST",
    amountMinor: 320000, // $3,200.00
    currency: "USD",
    method: "PAYPAL",
    accountDetails: "chloe.z.payouts@example.com",
    status: "PENDING",
    requestedAt: "2026-11-14T14:10:00Z",
  },
  {
    id: "wth-103",
    reference: "WTH-2026-9019",
    userId: "usr-agency-01",
    userName: "Royal Stars Media",
    userRole: "AGENCY",
    amountMinor: 890000, // $8,900.00
    currency: "USD",
    method: "BANK_TRANSFER",
    accountDetails: "Bank of America Business **** 1198",
    status: "PENDING",
    requestedAt: "2026-11-13T18:40:00Z",
  },
  {
    id: "wth-104",
    reference: "WTH-2026-9018",
    userId: "usr-005",
    userName: "Sophia Martinez",
    userRole: "HOST",
    amountMinor: 85000, // $850.00
    currency: "USD",
    method: "CRYPTO_USDT",
    accountDetails: "TRC20: TXX938vA7z...bK19q",
    status: "APPROVED",
    requestedAt: "2026-11-12T11:00:00Z",
    reviewedAt: "2026-11-13T09:30:00Z",
    reviewedBy: "Alex Rivera",
  },
  {
    id: "wth-105",
    reference: "WTH-2026-9017",
    userId: "usr-002",
    userName: "Liam Vance",
    userRole: "HOST",
    amountMinor: 40000, // $400.00
    currency: "USD",
    method: "PAYPAL",
    accountDetails: "liam.vance@example.com",
    status: "PAID",
    requestedAt: "2026-11-10T16:15:00Z",
    reviewedAt: "2026-11-11T10:00:00Z",
    reviewedBy: "Alex Rivera",
  },
];

export const INITIAL_BUY_REQUESTS: BuyRequestEntity[] = [
  {
    id: "buy-501",
    reference: "BUY-2026-4401",
    userId: "usr-004",
    userName: "Marcus Holloway",
    packageId: "pkg-03",
    packageName: "Diamond Chest",
    diamondsAmount: 50000,
    priceMinor: 49900, // $499.00
    currency: "USD",
    paymentMethod: "BANK_TRANSFER",
    status: "PENDING",
    submittedAt: "2026-11-14T16:30:00Z",
  },
  {
    id: "buy-502",
    reference: "BUY-2026-4400",
    userId: "usr-002",
    userName: "Liam Vance",
    packageId: "pkg-02",
    packageName: "Diamond Sack",
    diamondsAmount: 10000,
    priceMinor: 9900, // $99.00
    currency: "USD",
    paymentMethod: "CRYPTO",
    status: "PENDING",
    submittedAt: "2026-11-14T13:00:00Z",
  },
  {
    id: "buy-503",
    reference: "BUY-2026-4399",
    userId: "usr-001",
    userName: "Aria Thorne",
    packageId: "pkg-04",
    packageName: "Royal Vault",
    diamondsAmount: 120000,
    priceMinor: 99900,
    currency: "USD",
    paymentMethod: "BANK_TRANSFER",
    status: "APPROVED",
    submittedAt: "2026-11-13T12:00:00Z",
    reviewedAt: "2026-11-13T14:15:00Z",
  },
];

export const INITIAL_REPORTS: ReportEntity[] = [
  {
    id: "rep-801",
    reference: "REP-2026-110",
    reporterId: "usr-002",
    reporterName: "Liam Vance",
    targetId: "usr-006",
    targetName: "David Sterling",
    targetType: "USER",
    reason: "HARASSMENT",
    severity: "HIGH",
    status: "OPEN",
    notes: "Repeated offensive remarks in private chat and live stream comment section.",
    reportedAt: "2026-11-14T17:15:00Z",
  },
  {
    id: "rep-802",
    reference: "REP-2026-109",
    reporterId: "usr-001",
    reporterName: "Aria Thorne",
    targetId: "usr-004",
    targetName: "Marcus Holloway",
    targetType: "USER",
    reason: "SPAM",
    severity: "MEDIUM",
    status: "INVESTIGATING",
    notes: "Automated link spamming in party room.",
    reportedAt: "2026-11-14T16:00:00Z",
  },
  {
    id: "rep-803",
    reference: "REP-2026-108",
    reporterId: "usr-003",
    reporterName: "Chloe Zhang",
    targetId: "str-901",
    targetName: "Late Night Beats #4",
    targetType: "STREAM",
    reason: "HATE_SPEECH",
    severity: "CRITICAL",
    status: "RESOLVED",
    notes: "Stream terminated and host warned.",
    reportedAt: "2026-11-13T21:40:00Z",
  },
];

export const INITIAL_LIVE_STREAMS: LiveStreamEntity[] = [
  {
    id: "str-901",
    streamerId: "usr-001",
    streamerName: "Aria Thorne",
    streamerAvatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    agencyId: "agn-001",
    title: "Acoustic Chill Vibes & Chatting",
    category: "MUSIC",
    viewersCount: 1420,
    diamondsEarned: 38400,
    status: "LIVE",
    startedAt: "2026-11-14T18:30:00Z",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80",
  },
  {
    id: "str-902",
    streamerId: "usr-007",
    streamerName: "Maya Lin",
    streamerAvatar:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80",
    agencyId: "agn-001",
    title: "Weekend Dance Battle & Requests",
    category: "DANCE",
    viewersCount: 2890,
    diamondsEarned: 74200,
    status: "LIVE",
    startedAt: "2026-11-14T19:00:00Z",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1547153760-18fc86324498?w=500&auto=format&fit=crop&q=80",
  },
  {
    id: "str-903",
    streamerId: "usr-005",
    streamerName: "Sophia Martinez",
    streamerAvatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    agencyId: "agn-003",
    title: "Late Night Gaming - Ranked Matches",
    category: "GAMING",
    viewersCount: 940,
    diamondsEarned: 18500,
    status: "LIVE",
    startedAt: "2026-11-14T19:15:00Z",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500&auto=format&fit=crop&q=80",
  },
];

export const INITIAL_DIAMOND_PACKAGES: DiamondPackageEntity[] = [
  {
    id: "pkg-01",
    name: "Starter Pouch",
    diamonds: 1000,
    bonusDiamonds: 50,
    priceMinor: 999, // $9.99
    currency: "USD",
    badge: "Popular",
    isActive: true,
    displayOrder: 1,
  },
  {
    id: "pkg-02",
    name: "Diamond Sack",
    diamonds: 10000,
    bonusDiamonds: 800,
    priceMinor: 9900, // $99.00
    currency: "USD",
    badge: "Best Value",
    isActive: true,
    displayOrder: 2,
  },
  {
    id: "pkg-03",
    name: "Diamond Chest",
    diamonds: 50000,
    bonusDiamonds: 5000,
    priceMinor: 49900, // $499.00
    currency: "USD",
    badge: "PRO",
    isActive: true,
    displayOrder: 3,
  },
  {
    id: "pkg-04",
    name: "Royal Vault",
    diamonds: 120000,
    bonusDiamonds: 15000,
    priceMinor: 99900, // $999.00
    currency: "USD",
    badge: "VIP Exclusive",
    isActive: true,
    displayOrder: 4,
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntity[] = [
  {
    id: "aud-001",
    actorId: "usr-super-01",
    actorName: "Alex Rivera",
    actorRole: "SUPER_ADMIN",
    action: "WITHDRAWAL_APPROVED",
    resourceType: "WITHDRAWAL",
    resourceId: "wth-104",
    summary: "Approved payout request $850.00 for Sophia Martinez",
    timestamp: "2026-11-13T09:30:00Z",
    ipAddress: "192.168.1.10",
  },
  {
    id: "aud-002",
    actorId: "usr-admin-01",
    actorName: "Sarah Chen",
    actorRole: "ADMIN",
    action: "USER_SUSPENDED",
    resourceType: "USER",
    resourceId: "usr-004",
    summary: "Suspended Marcus Holloway for 7 days due to chat policy violation",
    timestamp: "2026-11-12T10:00:00Z",
    ipAddress: "192.168.1.45",
  },
  {
    id: "aud-003",
    actorId: "usr-super-01",
    actorName: "Alex Rivera",
    actorRole: "SUPER_ADMIN",
    action: "PACKAGE_UPDATED",
    resourceType: "DIAMOND_PACKAGE",
    resourceId: "pkg-03",
    summary: "Updated Diamond Chest bonus diamond pool to 5,000",
    timestamp: "2026-11-10T14:20:00Z",
    ipAddress: "192.168.1.10",
  },
];

export const INITIAL_NOTIFICATIONS: NotificationEntity[] = [
  {
    id: "notif-01",
    title: "New High-Value Withdrawal",
    message: "Royal Stars Media requested settlement withdrawal of $8,900.00",
    type: "WARNING",
    isRead: false,
    createdAt: "2026-11-13T18:40:00Z",
    link: "/withdrawals",
  },
  {
    id: "notif-02",
    title: "Critical Moderation Alert",
    message: "Report #REP-2026-108 on stream flagged for urgent review",
    type: "SECURITY",
    isRead: false,
    createdAt: "2026-11-13T21:40:00Z",
    link: "/reports",
  },
  {
    id: "notif-03",
    title: "System Update Complete",
    message: "Maintenance window concluded with 100% services operational.",
    type: "SUCCESS",
    isRead: true,
    createdAt: "2026-11-12T04:00:00Z",
  },
];
