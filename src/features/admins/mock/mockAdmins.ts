import {
  AdminEntity,
  AdminPermissionOption,
  AdminActivityLog,
  CreateAdminInput,
  UpdateAdminInput,
  AdminStatus,
} from "../types/admin.types";

export const PERMISSION_OPTIONS: AdminPermissionOption[] = [
  {
    key: "user_management",
    label: "User Management",
    description: "Manage platform users, profiles, account suspensions, and bans",
    category: "Core",
  },
  {
    key: "host_management",
    label: "Host Management",
    description: "Oversee streaming hosts, earnings tiers, and performance records",
    category: "Core",
  },
  {
    key: "reports_moderation",
    label: "Reports & Moderation",
    description: "Handle harassment reports, content flags, and moderation queue",
    category: "Moderation",
  },
  {
    key: "finance",
    label: "Finance",
    description: "Approve withdrawal requests, manage payments, and audit ledgers",
    category: "Financial",
  },
  {
    key: "host_verification",
    label: "Host Verification",
    description: "Review KYC verification submissions, ID documents, and selfie checks",
    category: "Operations",
  },
  {
    key: "streams_rooms",
    label: "Live Streams & Party Rooms",
    description: "Monitor live broadcasts, audio rooms, and enforce safety policies",
    category: "Moderation",
  },
  {
    key: "diamond_economy",
    label: "Diamond Economy",
    description: "Manage diamond packages, coin purchase approvals, and exchange rates",
    category: "Financial",
  },
  {
    key: "agency_management",
    label: "Agency Oversight",
    description: "Approve agency registrations, monitor commission cuts, and agency lists",
    category: "Operations",
  },
  {
    key: "security_audit",
    label: "Security & Audit Logs",
    description: "Inspect privileged action trails, IP access histories, and security logs",
    category: "Core",
  },
];

export const INITIAL_ADMINS: AdminEntity[] = [
  {
    id: "adm-01",
    fullName: "Alex Rivera",
    email: "superadmin@hugcall.com",
    role: "SUPER_ADMIN",
    status: "ACTIVE",
    department: "Executive & Core Infra",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1711 000111",
    permissions: [
      "user_management",
      "host_management",
      "reports_moderation",
      "finance",
      "host_verification",
      "streams_rooms",
      "diamond_economy",
      "agency_management",
      "security_audit",
    ],
    createdAt: "2025-01-10T08:00:00Z",
    lastLoginAt: "2026-11-15T10:15:00Z",
    lastLoginIp: "103.114.98.12 (Dhaka, BD)",
    twoFactorEnabled: true,
    activityCount: 412,
  },
  {
    id: "adm-02",
    fullName: "Sarah Chen",
    email: "sarah.chen@hugcall.com",
    role: "ADMIN",
    status: "ACTIVE",
    department: "Talent & Verification",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1812 222333",
    permissions: [
      "host_management",
      "host_verification",
      "reports_moderation",
      "streams_rooms",
    ],
    createdAt: "2025-02-15T10:30:00Z",
    lastLoginAt: "2026-11-15T09:40:00Z",
    lastLoginIp: "103.205.71.44 (Chittagong, BD)",
    twoFactorEnabled: true,
    activityCount: 284,
  },
  {
    id: "adm-03",
    fullName: "Marcus Vance",
    email: "marcus.ops@hugcall.com",
    role: "ADMIN",
    status: "ACTIVE",
    department: "Finance & Settlement",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1913 333444",
    permissions: [
      "finance",
      "diamond_economy",
      "user_management",
    ],
    createdAt: "2025-03-01T12:00:00Z",
    lastLoginAt: "2026-11-14T17:20:00Z",
    lastLoginIp: "103.114.98.88 (Dhaka, BD)",
    twoFactorEnabled: true,
    activityCount: 198,
  },
  {
    id: "adm-04",
    fullName: "Fatima Zahra",
    email: "fatima.safety@hugcall.com",
    role: "ADMIN",
    status: "ACTIVE",
    department: "Trust & Safety Moderation",
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1614 444555",
    permissions: [
      "reports_moderation",
      "user_management",
      "streams_rooms",
    ],
    createdAt: "2025-04-12T09:00:00Z",
    lastLoginAt: "2026-11-15T08:05:00Z",
    lastLoginIp: "103.114.99.15 (Dhaka, BD)",
    twoFactorEnabled: false,
    activityCount: 512,
  },
  {
    id: "adm-05",
    fullName: "Tanvir Ahmed",
    email: "tanvir.agencies@hugcall.com",
    role: "ADMIN",
    status: "INACTIVE",
    department: "Agency Relations",
    avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1715 555666",
    permissions: [
      "agency_management",
      "host_management",
    ],
    createdAt: "2025-06-20T14:15:00Z",
    lastLoginAt: "2026-11-02T11:20:00Z",
    lastLoginIp: "182.160.100.2 (Sylhet, BD)",
    twoFactorEnabled: true,
    activityCount: 76,
  },
  {
    id: "adm-06",
    fullName: "Elena Rostova",
    email: "elena.sec@hugcall.com",
    role: "ADMIN",
    status: "SUSPENDED",
    department: "Night Shift Operations",
    avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1516 666777",
    permissions: [
      "streams_rooms",
      "reports_moderation",
    ],
    createdAt: "2025-08-01T16:00:00Z",
    lastLoginAt: "2026-10-25T03:10:00Z",
    lastLoginIp: "103.114.98.40 (Dhaka, BD)",
    twoFactorEnabled: false,
    activityCount: 45,
  },
];

export const MOCK_ADMIN_ACTIVITIES: Record<string, AdminActivityLog[]> = {
  "adm-01": [
    {
      id: "act-101",
      adminId: "adm-01",
      action: "Created Platform Admin",
      category: "SECURITY",
      description: "Created new administrator account for Sarah Chen with verification permissions",
      targetId: "adm-02",
      targetName: "Sarah Chen",
      ipAddress: "103.114.98.12",
      timestamp: "2026-11-15T09:12:00Z",
      status: "SUCCESS",
    },
    {
      id: "act-102",
      adminId: "adm-01",
      action: "System Policy Update",
      category: "SECURITY",
      description: "Updated minimum withdrawal threshold from ৳3,000 to ৳5,000",
      ipAddress: "103.114.98.12",
      timestamp: "2026-11-14T15:30:00Z",
      status: "SUCCESS",
    },
    {
      id: "act-103",
      adminId: "adm-01",
      action: "Suspended Operator",
      category: "SECURITY",
      description: "Suspended Elena Rostova pending internal security audit",
      targetId: "adm-06",
      targetName: "Elena Rostova",
      ipAddress: "103.114.98.12",
      timestamp: "2026-10-26T09:00:00Z",
      status: "WARNING",
    },
  ],
  "adm-02": [
    {
      id: "act-201",
      adminId: "adm-02",
      action: "Approved Host KYC",
      category: "HOST",
      description: "Verified NID documents and selfie match for host Ayesha Khan",
      targetId: "host-492",
      targetName: "Ayesha Khan",
      ipAddress: "103.205.71.44",
      timestamp: "2026-11-15T09:35:00Z",
      status: "SUCCESS",
    },
    {
      id: "act-202",
      adminId: "adm-02",
      action: "Rejected Host Verification",
      category: "HOST",
      description: "Rejected verification request due to expired government identification",
      targetId: "host-488",
      targetName: "Rifat Hasan",
      ipAddress: "103.205.71.44",
      timestamp: "2026-11-15T08:50:00Z",
      status: "WARNING",
    },
    {
      id: "act-203",
      adminId: "adm-02",
      action: "Terminated Violating Live Stream",
      category: "MODERATION",
      description: "Force closed live stream #ls-8812 for vulgar audio policy violation",
      targetId: "stream-8812",
      targetName: "Night Chat Room 4",
      ipAddress: "103.205.71.44",
      timestamp: "2026-11-14T22:15:00Z",
      status: "SUCCESS",
    },
  ],
  "adm-03": [
    {
      id: "act-301",
      adminId: "adm-03",
      action: "Approved Diamond Withdrawal",
      category: "FINANCE",
      description: "Processed bKash payout of ৳18,500 for Agency Star Management",
      targetId: "wd-9821",
      targetName: "Star Agency Payout",
      ipAddress: "103.114.98.88",
      timestamp: "2026-11-15T08:20:00Z",
      status: "SUCCESS",
    },
    {
      id: "act-302",
      adminId: "adm-03",
      action: "Diamond Package Modified",
      category: "FINANCE",
      description: "Updated Tier-4 Mega Diamond Package bonus from +10% to +15%",
      targetId: "pkg-4",
      targetName: "50,000 Diamonds Pack",
      ipAddress: "103.114.98.88",
      timestamp: "2026-11-13T14:40:00Z",
      status: "SUCCESS",
    },
  ],
};

// In-memory store for session persistence
let adminStore: AdminEntity[] = [...INITIAL_ADMINS];

export const getAdminsList = (): AdminEntity[] => {
  return [...adminStore];
};

export const getAdminById = (id: string): AdminEntity | undefined => {
  return adminStore.find((admin) => admin.id === id);
};

export const createAdmin = (input: CreateAdminInput): AdminEntity => {
  const newAdmin: AdminEntity = {
    id: `adm-${String(adminStore.length + 1).padStart(2, "0")}`,
    fullName: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    role: input.role,
    status: input.status,
    department: input.department.trim() || "General Administration",
    avatarUrl:
      input.avatarUrl ||
      `https://images.unsplash.com/photo-${1534528741775 + adminStore.length * 500}?w=150&auto=format&fit=crop&q=80`,
    phone: input.phone?.trim() || undefined,
    permissions: input.permissions,
    createdAt: new Date().toISOString(),
    twoFactorEnabled: false,
    activityCount: 0,
  };

  adminStore = [newAdmin, ...adminStore];
  return newAdmin;
};

export const updateAdmin = (id: string, input: UpdateAdminInput): AdminEntity => {
  const existingIndex = adminStore.findIndex((admin) => admin.id === id);
  if (existingIndex === -1) {
    throw new Error(`Admin with ID ${id} not found.`);
  }

  const existing = adminStore[existingIndex];
  const updated: AdminEntity = {
    ...existing,
    fullName: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    role: input.role,
    status: input.status,
    department: input.department.trim() || existing.department,
    phone: input.phone?.trim() || undefined,
    permissions: input.permissions,
    avatarUrl: input.avatarUrl !== undefined ? input.avatarUrl : existing.avatarUrl,
  };

  adminStore = [
    ...adminStore.slice(0, existingIndex),
    updated,
    ...adminStore.slice(existingIndex + 1),
  ];

  return updated;
};

export const updateAdminStatus = (id: string, status: AdminStatus): AdminEntity => {
  const existing = adminStore.find((admin) => admin.id === id);
  if (!existing) {
    throw new Error(`Admin with ID ${id} not found.`);
  }

  // Prevent suspending the primary super admin
  if (existing.id === "adm-01" && status !== "ACTIVE") {
    throw new Error("Cannot deactivate or suspend the Primary Super Administrator.");
  }

  return updateAdmin(id, {
    fullName: existing.fullName,
    email: existing.email,
    role: existing.role,
    status,
    department: existing.department,
    phone: existing.phone,
    permissions: existing.permissions,
  });
};

export const deleteAdmin = (id: string): boolean => {
  if (id === "adm-01") {
    throw new Error("Primary Super Administrator cannot be deleted.");
  }

  const initialCount = adminStore.length;
  adminStore = adminStore.filter((admin) => admin.id !== id);
  return adminStore.length < initialCount;
};
