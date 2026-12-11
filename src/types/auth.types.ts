import { APP_CONFIG } from "@/config/app.config";
import { Role } from "./permission.types";
import { AdminPermission, UserPermission } from "./pagePermission.types";

/**
 * Exact roles supported by the backend API.
 */
export type ApiRole = "SUPER_ADMIN" | "SUB_ADMIN" | "AGENCY" | "HOST" | "USER";

export type AuthMode = "api" | "demo";

export interface UserProfileRelation {
  isSelf: boolean;
  isFollowing: boolean;
  isFollowedBy: boolean;
  isMutual: boolean;
}

/**
 * Exact payload returned inside `response.data` of `GET /user/profile`.
 */
export interface UserProfileDto {
  _id?: string;
  id?: string;
  name: string;
  role: ApiRole | Role;
  email: string;
  contact?: string;
  loginType?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  profile?: string;
  verified: boolean;
  gender?: string;
  host: boolean;
  hostLive: boolean;
  isBanned: boolean;
  dateOfBirth?: string;
  language?: string[];
  country?: string;
  city?: string;
  totalFollowers?: number;
  totalFollowing?: number;
  totalFriends?: number;
  createdAt: string;
  updatedAt?: string;
  media?: unknown[];
  relation?: UserProfileRelation;
  // Optional forward-compatible RBAC/agency extensions if added by backend
  permissions?: UserPermission[];
  agencyId?: string;
  agencyName?: string;
  agency?: AgencyLoginSummary;
  sellerStatus?: AgencyLoginSummary["sellerStatus"];
}

export interface AgencyLoginSummary {
  _id: string;
  name: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  sellerStatus: "NONE" | "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
}

/**
 * Normalized authenticated dashboard user consumed across UI, guards, and RBAC.
 */
export interface User {
  id: string;
  fullName: string;
  email: string;
  profile?: string;
  profilePath?: string;
  role: Role;
  apiRole?: ApiRole | Role;
  permissions?: UserPermission[];
  agencyId?: string;
  agencyName?: string;
  agencyStatus?: AgencyLoginSummary["status"];
  sellerStatus?: AgencyLoginSummary["sellerStatus"];
  emailVerified?: boolean;
  verified?: boolean;
  contact?: string;
  country?: string;
  city?: string;
  location?: string;
  gender?: string;
  dateOfBirth?: string;
  language?: string[];
  host?: boolean;
  hostLive?: boolean;
  isBanned?: boolean;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
  createdAt: string;
  updatedAt?: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  authMode: AuthMode | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AdminLoginRequest {
  email: string;
  password: string;
}

/**
 * Exact response.data structure for POST /auth/admin-login and POST /auth/refresh-token
 */
export interface AuthTokensPayload {
  accessToken: string;
  refreshToken: string;
  role: ApiRole | Role;
  permissions?: AdminPermission[];
  agency?: AgencyLoginSummary;
}

export interface RefreshTokenRequest {
  token?: string;
}

export interface BackendErrorDetail {
  path: string;
  message: string;
}

export interface BackendErrorPayload {
  success: false;
  message: string;
  errorType?: string;
  errorMessages?: BackendErrorDetail[];
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken?: string;
}

const DASHBOARD_ALLOWED_ROLES: ReadonlySet<string> = new Set([
  "SUPER_ADMIN",
  "SUB_ADMIN",
  "ADMIN",
  "AGENCY",
]);

export function isDashboardAllowedRole(role: string | undefined | null): role is Role {
  return Boolean(role && DASHBOARD_ALLOWED_ROLES.has(role));
}

export function resolveProfileUrl(profilePath?: string): string | undefined {
  if (!profilePath) return undefined;
  if (
    /^https?:\/\//i.test(profilePath) ||
    profilePath.startsWith("data:") ||
    profilePath.startsWith("blob:")
  ) {
    return profilePath;
  }
  if (APP_CONFIG.assetUrl) {
    const cleanPath = profilePath.startsWith("/") ? profilePath : `/${profilePath}`;
    return `${APP_CONFIG.assetUrl.replace(/\/+$/, "")}${cleanPath}`;
  }
  // Do not guess asset origin when backend only gives a relative path and no assetUrl is configured.
  return undefined;
}

export function mapProfileDtoToUser(profile: UserProfileDto): User {
  const normalizedRole: Role = isDashboardAllowedRole(profile.role) ? profile.role : "SUB_ADMIN";

  return {
    id: profile._id ?? profile.id ?? profile.email,
    fullName: profile.name || profile.email,
    email: profile.email,
    profile: resolveProfileUrl(profile.profile),
    profilePath: profile.profile,
    role: normalizedRole,
    apiRole: profile.role,
    permissions: profile.permissions,
    agencyId: profile.agency?._id ?? profile.agencyId,
    agencyName: profile.agency?.name ?? profile.agencyName,
    agencyStatus: profile.agency?.status,
    sellerStatus: profile.agency?.sellerStatus ?? profile.sellerStatus,
    emailVerified: profile.verified,
    verified: profile.verified,
    contact: profile.contact,
    country: profile.country,
    city: profile.city,
    location: profile.location,
    gender: profile.gender,
    dateOfBirth: profile.dateOfBirth,
    language: profile.language,
    host: profile.host,
    hostLive: profile.hostLive,
    isBanned: profile.isBanned,
    status: profile.isBanned ? "SUSPENDED" : "ACTIVE",
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}
