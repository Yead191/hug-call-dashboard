export type AdminRole = "SUPER_ADMIN" | "ADMIN";
export type AdminStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

export type AdminPermissionKey =
  | "user_management"
  | "host_management"
  | "reports_moderation"
  | "finance"
  | "host_verification"
  | "streams_rooms"
  | "diamond_economy"
  | "agency_management"
  | "security_audit";

export interface AdminPermissionOption {
  key: AdminPermissionKey;
  label: string;
  description: string;
  category: "Core" | "Moderation" | "Financial" | "Operations";
}

export interface AdminActivityLog {
  id: string;
  adminId: string;
  action: string;
  category: "USER" | "HOST" | "FINANCE" | "MODERATION" | "SECURITY";
  description: string;
  targetId?: string;
  targetName?: string;
  ipAddress: string;
  timestamp: string;
  status: "SUCCESS" | "FAILED" | "WARNING";
}

export interface AdminEntity {
  id: string;
  fullName: string;
  email: string;
  role: AdminRole;
  status: AdminStatus;
  avatarUrl: string;
  phone?: string;
  department: string;
  permissions: AdminPermissionKey[];
  createdAt: string;
  lastLoginAt?: string;
  lastLoginIp?: string;
  twoFactorEnabled: boolean;
  activityCount: number;
}

export interface AdminFilterState {
  search: string;
  role: "ALL" | AdminRole;
  status: "ALL" | AdminStatus;
  permission: "ALL" | AdminPermissionKey;
}

export interface CreateAdminInput {
  fullName: string;
  email: string;
  password: string;
  role: AdminRole;
  status: AdminStatus;
  department: string;
  phone?: string;
  permissions: AdminPermissionKey[];
  avatarUrl?: string;
}

export interface UpdateAdminInput {
  fullName: string;
  email: string;
  role: AdminRole;
  status: AdminStatus;
  department: string;
  phone?: string;
  permissions: AdminPermissionKey[];
  avatarUrl?: string;
}
