import type { AdminPermission } from "@/types/pagePermission.types";
import type { SubAdmin } from "@/api/adminApi";

export type { AdminPermission };
export type AdminEntity = SubAdmin;
export type AdminStatus = SubAdmin["status"];
export type AdminPermissionKey = AdminPermission;

export interface AdminPermissionOption {
  key: AdminPermission;
  label: string;
}

export interface AdminFilterState {
  search: string;
  status: "all" | AdminStatus;
  permissions: AdminPermission[];
}

export interface CreateAdminInput {
  name: string;
  email: string;
  password: string;
  permissions: AdminPermission[];
}

export interface UpdateAdminInput {
  name?: string;
  email?: string;
  password?: string;
  permissions: AdminPermission[];
}
