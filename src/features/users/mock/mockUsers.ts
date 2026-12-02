import {
  UserEntity,
  UserCallRecord,
  UserWalletTransaction,
  UserReportRecord,
  UserActivityLog,
  UserAccountStatus,
  AdjustDiamondsPayload,
  UserModerationPayload,
} from "../types/user.types";

export const DEFAULT_MODERATED_AVATAR =
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80";

export const INITIAL_USERS: UserEntity[] = [
  {
    id: "usr-01",
    userCode: "USR-1001",
    fullName: "Farhan Ahmed",
    username: "farhan_vibe",
    profile:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    email: "farhan.ahmed@example.com",
    isEmailVerified: true,
    phone: "+880 1712 345678",
    country: "Bangladesh",
    city: "Dhaka",
    gender: "male",
    dateOfBirth: "1998-05-14",
    age: 28,
    bio: "Tech entrepreneur and live stream enthusiast. Love connecting with creative streamers.",
    riskTier: "NORMAL",
    internalNotes: "Verified patron. Active caller on tech and acoustic music streams.",
    availableDiamonds: 45200,
    spentDiamonds: 215400,
    purchasedDiamonds: 260600,
    gaveCallCount: 142,
    reportCount: 0,
    accountStatus: "active",
    registeredAt: "2025-02-10T11:20:00Z",
    lastActiveAt: "2026-11-16T18:40:00Z",
    deviceInfo: {
      os: "iOS 18.1 (iPhone 16 Pro)",
      appVersion: "v3.4.2",
      ipAddress: "103.114.96.12",
    },
  },
  {
    id: "usr-02",
    userCode: "USR-1002",
    fullName: "Elena Rostova",
    username: "elena_dance",
    profile:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    email: "elena.rostova@worldmail.com",
    isEmailVerified: true,
    phone: "+44 7911 123456",
    country: "United Kingdom",
    city: "London",
    gender: "female",
    dateOfBirth: "2001-08-22",
    age: 25,
    bio: "Dancer, music producer and avid traveler. Frequent caller on acoustic sessions.",
    riskTier: "NORMAL",
    internalNotes: "Verified creator supporter from UK region.",
    availableDiamonds: 125000,
    spentDiamonds: 489000,
    purchasedDiamonds: 614000,
    gaveCallCount: 310,
    reportCount: 1,
    accountStatus: "active",
    registeredAt: "2025-03-01T15:00:00Z",
    lastActiveAt: "2026-11-16T19:15:00Z",
    deviceInfo: {
      os: "Android 15 (Pixel 9)",
      appVersion: "v3.4.2",
      ipAddress: "82.165.197.1",
    },
  },
  {
    id: "usr-03",
    userCode: "USR-1003",
    fullName: "Tariqul Hasan",
    username: "tariq_tiger",
    profile:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    email: "tariq.hasan@dhakamail.com",
    isEmailVerified: true,
    phone: "+880 1819 887766",
    country: "Bangladesh",
    city: "Chittagong",
    gender: "male",
    dateOfBirth: "1995-11-03",
    age: 31,
    bio: "Trading commodities and spending free evenings on party audio broadcasts.",
    riskTier: "HIGH_RISK",
    internalNotes:
      "Multiple host complaints for verbal hostility. Monitored for suspension compliance.",
    availableDiamonds: 8400,
    spentDiamonds: 87500,
    purchasedDiamonds: 95900,
    gaveCallCount: 48,
    reportCount: 4,
    accountStatus: "suspended",
    suspensionDurationDays: 7,
    suspensionReason:
      "Disruptive verbal harassment reported during 3 consecutive host live sessions.",
    suspendedAt: "2026-11-13T10:30:00Z",
    registeredAt: "2025-05-18T08:45:00Z",
    lastActiveAt: "2026-11-13T10:28:00Z",
    deviceInfo: {
      os: "Android 14 (Samsung S24)",
      appVersion: "v3.3.9",
      ipAddress: "103.245.18.99",
    },
  },
  {
    id: "usr-04",
    userCode: "USR-1004",
    fullName: "Chloe Dubois",
    username: "chloe_paris",
    profile:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    email: "chloe.dubois@montreal.ca",
    isEmailVerified: false,
    phone: "+1 514 555 0192",
    country: "Canada",
    city: "Montreal",
    gender: "female",
    dateOfBirth: "2003-02-17",
    age: 23,
    bio: "Creative director in fashion. Curious new user exploring interactive talent.",
    riskTier: "MONITORED",
    internalNotes: "Unverified email address. Awaiting identity or email confirmation token.",
    availableDiamonds: 3200,
    spentDiamonds: 14500,
    purchasedDiamonds: 17700,
    gaveCallCount: 16,
    reportCount: 0,
    accountStatus: "active",
    registeredAt: "2026-10-05T14:10:00Z",
    lastActiveAt: "2026-11-16T12:05:00Z",
    deviceInfo: {
      os: "iOS 18.0 (iPhone 15)",
      appVersion: "v3.4.1",
      ipAddress: "198.51.100.42",
    },
  },
  {
    id: "usr-05",
    userCode: "USR-1005",
    fullName: "Viktor Ivanov",
    username: "viktor_shadow",
    profile:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    email: "viktor.ivanov@secmail.org",
    isEmailVerified: false,
    phone: "+7 916 555 7890",
    country: "Russian Federation",
    city: "Moscow",
    gender: "male",
    dateOfBirth: "1992-09-30",
    age: 34,
    bio: "Account terminated by administration.",
    riskTier: "HIGH_RISK",
    internalNotes: "Confirmed fraudster. Payment cards blocked globally across Stripe radar.",
    availableDiamonds: 0,
    spentDiamonds: 680000,
    purchasedDiamonds: 680000,
    gaveCallCount: 89,
    reportCount: 7,
    accountStatus: "banned",
    banReason:
      "Permanent ban: Fraudulent card chargebacks and repeated malicious payment disputes exceeding $4,500.",
    bannedAt: "2026-11-02T16:45:00Z",
    registeredAt: "2025-01-20T09:15:00Z",
    lastActiveAt: "2026-11-02T16:40:00Z",
    deviceInfo: {
      os: "Windows 11 / Web Client",
      appVersion: "v3.2.0",
      ipAddress: "95.173.136.24",
    },
  },
  {
    id: "usr-06",
    userCode: "USR-1006",
    fullName: "Aaliyah Al-Mansoor",
    username: "aaliyah_vibes",
    profile:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80",
    email: "aaliyah.mansoor@gulfbiz.ae",
    isEmailVerified: true,
    phone: "+971 50 123 9876",
    country: "United Arab Emirates",
    city: "Dubai",
    gender: "female",
    dateOfBirth: "1997-12-05",
    age: 28,
    bio: "VIP diamond patron and live room host supporter. Always supporting top singers.",
    riskTier: "VIP",
    internalNotes:
      "Top tier whale patron. Whitelisted for high-volume transactions and priority support.",
    availableDiamonds: 385000,
    spentDiamonds: 1420000,
    purchasedDiamonds: 1805000,
    gaveCallCount: 420,
    reportCount: 0,
    accountStatus: "active",
    registeredAt: "2025-04-12T13:30:00Z",
    lastActiveAt: "2026-11-16T17:22:00Z",
    deviceInfo: {
      os: "iOS 18.1 (iPhone 16 Pro Max)",
      appVersion: "v3.4.2",
      ipAddress: "185.120.24.8",
    },
  },
  {
    id: "usr-07",
    userCode: "USR-1007",
    fullName: "Liam O'Connor",
    username: "liam_dublin",
    profile:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    email: "liam.oconnor@irelandmail.ie",
    isEmailVerified: true,
    phone: "+353 87 654 3210",
    country: "Ireland",
    city: "Dublin",
    gender: "male",
    dateOfBirth: "1999-03-27",
    age: 27,
    bio: "Musician and sound designer. Connecting with global music creators.",
    riskTier: "NORMAL",
    internalNotes: "Standard user account in good standing.",
    availableDiamonds: 18400,
    spentDiamonds: 52000,
    purchasedDiamonds: 70400,
    gaveCallCount: 64,
    reportCount: 0,
    accountStatus: "active",
    registeredAt: "2025-07-22T19:00:00Z",
    lastActiveAt: "2026-11-15T22:10:00Z",
    deviceInfo: {
      os: "macOS 15.1 / Web Client",
      appVersion: "v3.4.2",
      ipAddress: "89.100.12.44",
    },
  },
  {
    id: "usr-08",
    userCode: "USR-1008",
    fullName: "Alex Rivera",
    username: "alex_nonbinary",
    profile:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    email: "alex.rivera@solomail.net",
    isEmailVerified: false,
    phone: "+1 415 555 8899",
    country: "United States",
    city: "San Francisco",
    gender: "other",
    dateOfBirth: "2002-07-19",
    age: 24,
    bio: "Game developer and esports caster.",
    riskTier: "MONITORED",
    internalNotes: "Pending email confirmation. Moderation flagged for investigation.",
    availableDiamonds: 5600,
    spentDiamonds: 28900,
    purchasedDiamonds: 34500,
    gaveCallCount: 32,
    reportCount: 1,
    accountStatus: "active",
    registeredAt: "2026-08-14T10:15:00Z",
    lastActiveAt: "2026-11-16T15:45:00Z",
    deviceInfo: {
      os: "Android 15 (Pixel 8)",
      appVersion: "v3.4.0",
      ipAddress: "192.0.2.78",
    },
  },
  {
    id: "usr-09",
    userCode: "USR-1009",
    fullName: "Nusrat Jahan",
    username: "nusrat_sweet",
    profile:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    email: "nusrat.jahan@uttaramail.com",
    isEmailVerified: true,
    phone: "+880 1612 998877",
    country: "Bangladesh",
    city: "Dhaka",
    gender: "female",
    dateOfBirth: "2004-10-10",
    age: 22,
    bio: "Student and music lover. Chatting with favorite hosts.",
    riskTier: "NORMAL",
    internalNotes: "Organic mobile registration.",
    availableDiamonds: 1200,
    spentDiamonds: 6400,
    purchasedDiamonds: 7600,
    gaveCallCount: 11,
    reportCount: 0,
    accountStatus: "active",
    registeredAt: "2026-09-02T16:20:00Z",
    lastActiveAt: "2026-11-16T11:50:00Z",
    deviceInfo: {
      os: "iOS 18.0 (iPhone 13)",
      appVersion: "v3.4.1",
      ipAddress: "103.140.8.22",
    },
  },
  {
    id: "usr-10",
    userCode: "USR-1010",
    fullName: "Marcus Sterling",
    username: "marcus_uk",
    profile:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    email: "marcus.sterling@londonlaw.co.uk",
    isEmailVerified: true,
    phone: "+44 7700 900123",
    country: "United Kingdom",
    city: "Manchester",
    gender: "male",
    dateOfBirth: "1989-04-05",
    age: 37,
    bio: "Under administrative temporary review.",
    riskTier: "HIGH_RISK",
    internalNotes: "Multiple stream conduct warnings issued. 14 days sanction applied.",
    availableDiamonds: 15000,
    spentDiamonds: 112000,
    purchasedDiamonds: 127000,
    gaveCallCount: 75,
    reportCount: 3,
    accountStatus: "suspended",
    suspensionDurationDays: 14,
    suspensionReason:
      "Suspicious gifting pattern and multiple host reports regarding inappropriate remarks during private calls.",
    suspendedAt: "2026-11-10T12:00:00Z",
    registeredAt: "2025-06-15T18:25:00Z",
    lastActiveAt: "2026-11-10T11:58:00Z",
    deviceInfo: {
      os: "Android 14 (OnePlus 12)",
      appVersion: "v3.3.8",
      ipAddress: "212.58.244.70",
    },
  },
];

let userStore: UserEntity[] = [...INITIAL_USERS];

export const INITIAL_USER_CALLS: Record<string, UserCallRecord[]> = {
  "usr-01": [
    {
      id: "ucall-101",
      hostId: "hst-01",
      hostName: "Nusrat Jahan",
      hostUsername: "nusrat_live",
      hostprofile:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      hostCode: "HST-1001",
      durationSeconds: 1240,
      diamondsSpent: 2480,
      status: "COMPLETED",
      startedAt: "2026-11-16T17:45:00Z",
    },
    {
      id: "ucall-102",
      hostId: "hst-02",
      hostName: "Sadia Islam",
      hostUsername: "sadia_melody",
      hostprofile:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      hostCode: "HST-1002",
      durationSeconds: 860,
      diamondsSpent: 1720,
      status: "COMPLETED",
      startedAt: "2026-11-15T21:10:00Z",
    },
    {
      id: "ucall-103",
      hostId: "hst-03",
      hostName: "Rahim Chowdhury",
      hostUsername: "rahim_acoustic",
      hostprofile:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      hostCode: "HST-1003",
      durationSeconds: 0,
      diamondsSpent: 0,
      status: "MISSED",
      startedAt: "2026-11-14T19:30:00Z",
    },
    {
      id: "ucall-104",
      hostId: "hst-01",
      hostName: "Nusrat Jahan",
      hostUsername: "nusrat_live",
      hostprofile:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      hostCode: "HST-1001",
      durationSeconds: 2450,
      diamondsSpent: 4900,
      status: "COMPLETED",
      startedAt: "2026-11-12T20:15:00Z",
    },
  ],
};

export const INITIAL_USER_TRANSACTIONS: Record<string, UserWalletTransaction[]> = {
  "usr-01": [
    {
      id: "utx-201",
      type: "PURCHASE",
      amountDiamonds: 50000,
      reference: "PKG-DIAMOND-GOLD-9842",
      status: "COMPLETED",
      createdAt: "2026-11-16T15:20:00Z",
      note: "Standard AppStore Diamond Purchase Tier 4",
    },
    {
      id: "utx-202",
      type: "CALL_EXPENSE",
      amountDiamonds: -2480,
      reference: "CALL-HST-1001-998",
      status: "COMPLETED",
      createdAt: "2026-11-16T17:45:00Z",
      note: "Private Video Stream 20m 40s with Nusrat Jahan",
    },
    {
      id: "utx-203",
      type: "GIFT_SENT",
      amountDiamonds: -5000,
      reference: "GIFT-SUPER-ROCKET-120",
      status: "COMPLETED",
      createdAt: "2026-11-15T22:00:00Z",
      note: "Super Rocket Gift sent in Live Party Room #441",
    },
    {
      id: "utx-204",
      type: "PURCHASE",
      amountDiamonds: 100000,
      reference: "PKG-DIAMOND-PLATINUM-3312",
      status: "COMPLETED",
      createdAt: "2026-11-01T10:00:00Z",
      note: "Promotional Monthly Diamond Bundle",
    },
  ],
};

export const INITIAL_USER_REPORTS: Record<string, UserReportRecord[]> = {
  "usr-03": [
    {
      id: "urp-301",
      reportId: "REP-9921",
      reportedBy: "Nusrat Jahan (@nusrat_live)",
      reason: "Inappropriate language and harassment in private call",
      details:
        "User repeatedly demanded personal contact details and made hostile remarks after request was declined.",
      status: "RESOLVED",
      severity: "HIGH",
      createdAt: "2026-11-13T09:45:00Z",
    },
    {
      id: "urp-302",
      reportId: "REP-9904",
      reportedBy: "Sadia Islam (@sadia_melody)",
      reason: "Disruptive behavior in audio room",
      details: "Spammed repetitive loud noises through microphone.",
      status: "RESOLVED",
      severity: "MEDIUM",
      createdAt: "2026-11-12T22:15:00Z",
    },
  ],
  "usr-05": [
    {
      id: "urp-303",
      reportId: "REP-8812",
      reportedBy: "Payment Risk Engine (Automated)",
      reason: "Chargeback dispute triggered by issuing bank",
      details: "Three fraudulent reversals totaling $4,500 reported via Stripe.",
      status: "RESOLVED",
      severity: "CRITICAL",
      createdAt: "2026-11-02T16:00:00Z",
    },
  ],
};

export const INITIAL_USER_ACTIVITIES: Record<string, UserActivityLog[]> = {
  "usr-01": [
    {
      id: "uact-401",
      action: "DIAMOND_PURCHASE",
      actorName: "Farhan Ahmed",
      actorRole: "USER",
      description: "Purchased 50,000 Diamonds package via Apple In-App Purchase.",
      ipAddress: "103.114.96.12",
      timestamp: "2026-11-16T15:20:00Z",
      severity: "INFO",
    },
    {
      id: "uact-402",
      action: "PROFILE_UPDATED",
      actorName: "Farhan Ahmed",
      actorRole: "USER",
      description: "Updated profile bio and city to Dhaka.",
      ipAddress: "103.114.96.12",
      timestamp: "2026-11-14T11:10:00Z",
      severity: "INFO",
    },
    {
      id: "uact-403",
      action: "EMAIL_VERIFIED",
      actorName: "System Auth Service",
      actorRole: "SYSTEM",
      description: "Email verification link confirmed successfully.",
      ipAddress: "103.114.96.12",
      timestamp: "2025-02-10T11:25:00Z",
      severity: "INFO",
    },
    {
      id: "uact-404",
      action: "ACCOUNT_REGISTERED",
      actorName: "Farhan Ahmed",
      actorRole: "USER",
      description: "New user account created via mobile app registration.",
      ipAddress: "103.114.96.12",
      timestamp: "2025-02-10T11:20:00Z",
      severity: "INFO",
    },
  ],
};

// Store helpers
export const getUsers = (): UserEntity[] => {
  return [...userStore];
};

export const getUserById = (id: string): UserEntity | undefined => {
  return userStore.find((u) => u.id === id);
};

// Enterprise Balance Adjustment (Audited ledger workflow)
export const adjustUserDiamonds = (
  userId: string,
  payload: AdjustDiamondsPayload
): { user: UserEntity; transaction: UserWalletTransaction } => {
  const existingIndex = userStore.findIndex((u) => u.id === userId);
  if (existingIndex === -1) {
    throw new Error(`User with ID ${userId} not found.`);
  }

  const existing = userStore[existingIndex];
  const delta = payload.action === "CREDIT" ? Math.abs(payload.amount) : -Math.abs(payload.amount);
  const newBalance = Math.max(0, existing.availableDiamonds + delta);

  const updated: UserEntity = {
    ...existing,
    availableDiamonds: newBalance,
    purchasedDiamonds:
      payload.action === "CREDIT"
        ? existing.purchasedDiamonds + payload.amount
        : existing.purchasedDiamonds,
  };

  userStore = [
    ...userStore.slice(0, existingIndex),
    updated,
    ...userStore.slice(existingIndex + 1),
  ];

  // Ledger transaction
  const tx: UserWalletTransaction = {
    id: `utx-adj-${Date.now()}`,
    type: "ADMIN_ADJUSTMENT",
    amountDiamonds: delta,
    reference: payload.ticketReference || `ADJ-${Date.now().toString().slice(-6)}`,
    status: "COMPLETED",
    createdAt: new Date().toISOString(),
    note: `[${payload.reasonCategory}] ${payload.adminNote}`,
  };

  if (!INITIAL_USER_TRANSACTIONS[userId]) {
    INITIAL_USER_TRANSACTIONS[userId] = [];
  }
  INITIAL_USER_TRANSACTIONS[userId] = [tx, ...INITIAL_USER_TRANSACTIONS[userId]];

  // Activity audit log
  const audit: UserActivityLog = {
    id: `uact-${Date.now()}`,
    action: payload.action === "CREDIT" ? "DIAMONDS_CREDITED" : "DIAMONDS_DEBITED",
    actorName: "Super Admin",
    actorRole: "ADMIN",
    description: `Admin manual balance adjustment: ${delta > 0 ? "+" : ""}${delta} Diamonds. Reason: ${payload.adminNote}`,
    ipAddress: "127.0.0.1",
    timestamp: new Date().toISOString(),
    reason: payload.adminNote,
    severity: payload.action === "DEBIT" ? "WARNING" : "INFO",
  };

  if (!INITIAL_USER_ACTIVITIES[userId]) {
    INITIAL_USER_ACTIVITIES[userId] = [];
  }
  INITIAL_USER_ACTIVITIES[userId] = [audit, ...INITIAL_USER_ACTIVITIES[userId]];

  return { user: updated, transaction: tx };
};

// Trust & Safety Moderation profile controls
export const moderateUserProfile = (userId: string, payload: UserModerationPayload): UserEntity => {
  const existingIndex = userStore.findIndex((u) => u.id === userId);
  if (existingIndex === -1) {
    throw new Error(`User with ID ${userId} not found.`);
  }

  const existing = userStore[existingIndex];
  const updated: UserEntity = {
    ...existing,
    riskTier: payload.riskTier,
    internalNotes:
      payload.internalNotes !== undefined ? payload.internalNotes.trim() : existing.internalNotes,
    profile: payload.resetAvatar ? DEFAULT_MODERATED_AVATAR : existing.profile,
    avatarFlagged: payload.resetAvatar ? true : existing.avatarFlagged,
    bio: payload.clearBio ? "" : existing.bio,
    sessionsRevokedAt: payload.forceLogout ? new Date().toISOString() : existing.sessionsRevokedAt,
  };

  userStore = [
    ...userStore.slice(0, existingIndex),
    updated,
    ...userStore.slice(existingIndex + 1),
  ];

  const actionsTaken: string[] = [];
  if (payload.resetAvatar) actionsTaken.push("Avatar reset to standard placeholder");
  if (payload.clearBio) actionsTaken.push("Profile bio wiped");
  if (payload.forceLogout) actionsTaken.push("All active device sessions revoked");
  if (payload.riskTier !== existing.riskTier)
    actionsTaken.push(`Risk tier set to ${payload.riskTier}`);

  if (actionsTaken.length > 0) {
    const audit: UserActivityLog = {
      id: `uact-${Date.now()}`,
      action: "PROFILE_MODERATED",
      actorName: "Super Admin",
      actorRole: "ADMIN",
      description: `Moderation updates applied: ${actionsTaken.join("; ")}`,
      ipAddress: "127.0.0.1",
      timestamp: new Date().toISOString(),
      severity: "WARNING",
    };

    if (!INITIAL_USER_ACTIVITIES[userId]) {
      INITIAL_USER_ACTIVITIES[userId] = [];
    }
    INITIAL_USER_ACTIVITIES[userId] = [audit, ...INITIAL_USER_ACTIVITIES[userId]];
  }

  return updated;
};

// Direct quick action to reset inappropriate avatar
export const resetUserAvatar = (userId: string, reason?: string): UserEntity => {
  return moderateUserProfile(userId, {
    riskTier: getUserById(userId)?.riskTier || "MONITORED",
    resetAvatar: true,
    internalNotes: reason ? `Avatar reset: ${reason}` : undefined,
  });
};

// Invalidate all active mobile sessions (force logout)
export const invalidateUserSessions = (userId: string): UserEntity => {
  return moderateUserProfile(userId, {
    riskTier: getUserById(userId)?.riskTier || "NORMAL",
    forceLogout: true,
  });
};

// Status changes (Activate, Suspend, Ban)
export const updateUserStatus = (
  id: string,
  status: UserAccountStatus,
  reason?: string,
  durationDays?: number
): UserEntity => {
  const existing = userStore.find((u) => u.id === id);
  if (!existing) {
    throw new Error(`User with ID ${id} not found.`);
  }

  const updated: UserEntity = {
    ...existing,
    accountStatus: status,
    suspensionDurationDays: status === "suspended" ? durationDays || 7 : undefined,
    suspensionReason: status === "suspended" ? reason : undefined,
    suspendedAt: status === "suspended" ? new Date().toISOString() : undefined,
    banReason: status === "banned" ? reason : undefined,
    bannedAt: status === "banned" ? new Date().toISOString() : undefined,
  };

  const existingIndex = userStore.findIndex((u) => u.id === id);
  userStore = [
    ...userStore.slice(0, existingIndex),
    updated,
    ...userStore.slice(existingIndex + 1),
  ];

  return updated;
};

// Toggle email verification
export const toggleEmailVerification = (id: string, verified: boolean): UserEntity => {
  const existing = userStore.find((u) => u.id === id);
  if (!existing) {
    throw new Error(`User with ID ${id} not found.`);
  }

  const updated: UserEntity = {
    ...existing,
    isEmailVerified: verified,
  };

  const existingIndex = userStore.findIndex((u) => u.id === id);
  userStore = [
    ...userStore.slice(0, existingIndex),
    updated,
    ...userStore.slice(existingIndex + 1),
  ];

  return updated;
};

// Permanent account deletion (GDPR right to be forgotten)
export const deleteUserRecord = (id: string): boolean => {
  const countBefore = userStore.length;
  userStore = userStore.filter((u) => u.id !== id);
  return userStore.length < countBefore;
};

// Call records
export const getUserCalls = (userId: string): UserCallRecord[] => {
  if (INITIAL_USER_CALLS[userId]) {
    return INITIAL_USER_CALLS[userId];
  }
  const user = getUserById(userId);
  if (!user || user.gaveCallCount === 0) return [];

  return [
    {
      id: `ucall-${userId}-1`,
      hostId: "hst-01",
      hostName: "Nusrat Jahan",
      hostUsername: "nusrat_live",
      hostprofile:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      hostCode: "HST-1001",
      durationSeconds: 980,
      diamondsSpent: 1960,
      status: "COMPLETED",
      startedAt: "2026-11-15T19:30:00Z",
    },
    {
      id: `ucall-${userId}-2`,
      hostId: "hst-02",
      hostName: "Sadia Islam",
      hostUsername: "sadia_melody",
      hostprofile:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      hostCode: "HST-1002",
      durationSeconds: 1540,
      diamondsSpent: 3080,
      status: "COMPLETED",
      startedAt: "2026-11-14T21:00:00Z",
    },
  ];
};

// Transactions
export const getUserWalletTransactions = (userId: string): UserWalletTransaction[] => {
  if (INITIAL_USER_TRANSACTIONS[userId]) {
    return INITIAL_USER_TRANSACTIONS[userId];
  }
  const user = getUserById(userId);
  if (!user) return [];

  return [
    {
      id: `utx-${userId}-1`,
      type: "PURCHASE",
      amountDiamonds: user.purchasedDiamonds > 0 ? user.purchasedDiamonds : 5000,
      reference: `PKG-DIAMOND-INIT-${userId.toUpperCase()}`,
      status: "COMPLETED",
      createdAt: user.registeredAt,
      note: "Standard Welcome Diamond Bundle",
    },
    ...(user.spentDiamonds > 0
      ? [
          {
            id: `utx-${userId}-2`,
            type: "CALL_EXPENSE" as const,
            amountDiamonds: -Math.min(user.spentDiamonds, 5000),
            reference: `CALL-EXPENSE-${userId.toUpperCase()}`,
            status: "COMPLETED" as const,
            createdAt: user.lastActiveAt,
            note: "Private live streamer 1-on-1 audio/video sessions",
          },
        ]
      : []),
  ];
};

// Reports
export const getUserReports = (userId: string): UserReportRecord[] => {
  if (INITIAL_USER_REPORTS[userId]) {
    return INITIAL_USER_REPORTS[userId];
  }
  return [];
};

// Audit logs
export const getUserActivityLogs = (userId: string): UserActivityLog[] => {
  if (INITIAL_USER_ACTIVITIES[userId]) {
    return INITIAL_USER_ACTIVITIES[userId];
  }
  const user = getUserById(userId);
  if (!user) return [];

  const logs: UserActivityLog[] = [
    {
      id: `uact-${userId}-1`,
      action: "ACCOUNT_REGISTERED",
      actorName: user.fullName,
      actorRole: "USER",
      description: `User account created successfully via mobile authentication from ${user.city || "Unknown"}, ${user.country}.`,
      ipAddress: user.deviceInfo?.ipAddress || "103.114.96.12",
      timestamp: user.registeredAt,
      severity: "INFO",
    },
  ];

  if (user.isEmailVerified) {
    logs.unshift({
      id: `uact-${userId}-2`,
      action: "EMAIL_VERIFIED",
      actorName: "System Auth Service",
      actorRole: "SYSTEM",
      description: `Email ${user.email} confirmed via token verification.`,
      ipAddress: user.deviceInfo?.ipAddress || "103.114.96.12",
      timestamp: user.registeredAt,
      severity: "INFO",
    });
  }

  if (user.accountStatus === "suspended") {
    logs.unshift({
      id: `uact-${userId}-3`,
      action: "ACCOUNT_SUSPENDED",
      actorName: "Admin Security Team",
      actorRole: "ADMIN",
      description: `Suspended for ${user.suspensionDurationDays || 7} days: ${user.suspensionReason || "Policy violation"}`,
      ipAddress: "192.168.1.100",
      timestamp: user.suspendedAt || new Date().toISOString(),
      reason: user.suspensionReason,
      severity: "WARNING",
    });
  } else if (user.accountStatus === "banned") {
    logs.unshift({
      id: `uact-${userId}-4`,
      action: "ACCOUNT_BANNED",
      actorName: "Super Admin",
      actorRole: "SUPER_ADMIN",
      description: `Permanently banned: ${user.banReason || "Policy violation"}`,
      ipAddress: "192.168.1.100",
      timestamp: user.bannedAt || new Date().toISOString(),
      reason: user.banReason,
      severity: "CRITICAL",
    });
  }

  return logs;
};
