import { Role, Permission } from "./permission.types";

export interface User {
  id: string;
  fullName: string;
  email: string;
  avatarUrl?: string;
  role: Role;
  permissions?: Permission[];
  agencyId?: string;
  agencyName?: string;
  emailVerified?: boolean;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
}
