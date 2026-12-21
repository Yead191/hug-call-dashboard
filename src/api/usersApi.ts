import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";
import type { ApiResponse } from "./api.types";

export type DashboardUserStatus = "all" | "active" | "banned" | "suspended" | "unverified";
export type DashboardUserRole = "USER" | "HOST" | "AGENCY";
export type DashboardUserGender = "MALE" | "FEMALE";
export type DashboardUserSortBy = "createdAt" | "name" | "coins" | "diamonds" | "level";
export type BanType = "PERMANENT" | "TEMPORARY";
export type UserActivityCategory =
  | "purchase"
  | "wallet"
  | "call"
  | "live"
  | "support"
  | "social"
  | "account";

export interface DashboardUser {
  _id: string;
  name: string;
  email: string;
  loginType?: "email" | "google" | "apple" | null;
  contact?: string | null;
  profile?: string | null;
  role: DashboardUserRole;
  gender?: DashboardUserGender | null;
  country?: string | null;
  city?: string | null;
  level?: number | null;
  verified: boolean;
  isBanned: boolean;
  banType?: BanType | null;
  banReason?: string | null;
  bannedAt?: string | null;
  bannedUntil?: string | null;
  bannedBy?: AdminRef | null;
  host?: boolean;
  hostStatus?: string | null;
  coins?: number | null;
  diamonds?: number | null;
  totalFollowers?: number | null;
  createdAt: string;
}

export interface DashboardUserProfile extends DashboardUser {
  bio?: string | null;
  dateOfBirth?: string | null;
  language?: string | null;
  location?: string | null;
  callRate?: number | null;
  hostAppliedAt?: string | null;
  totalCoinsSpent?: number | null;
  totalCoinsReceived?: number | null;
  totalDiamondsSpent?: number | null;
  totalDiamondsPurchased?: number | null;
  totalFollowing?: number | null;
  totalFriends?: number | null;
}

export interface DashboardUserListFilters {
  status: DashboardUserStatus;
  searchTerm?: string;
  role?: DashboardUserRole;
  gender?: DashboardUserGender;
  sortBy: DashboardUserSortBy;
  sortOrder: "asc" | "desc";
  limit: number;
}

export interface DashboardUserListQuery {
  filters: DashboardUserListFilters;
  generation: number;
}

export interface DashboardUserCursorPage {
  success: boolean;
  message?: string;
  data: DashboardUser[];
  pagination: {
    limit: number;
    hasMore: boolean;
    nextCursor: string | null;
  };
}

export interface DashboardUserStatusCounts {
  all: number;
  active: number;
  banned: number;
  suspended: number;
  unverified: number;
}

export interface AdminRef {
  _id: string;
  name: string;
  profile?: string | null;
  role: string;
}

export interface UserBanState {
  userId: string;
  isBanned: boolean;
  banType: BanType | null;
  banReason: string | null;
  bannedAt: string | null;
  bannedUntil: string | null;
  bannedBy: AdminRef | null;
}

export interface ModerationRecord {
  _id: string;
  user: string;
  action: "BAN" | "SUSPEND" | "UNBAN";
  reason?: string;
  durationDays?: number;
  bannedUntil?: string;
  by: AdminRef | null;
  createdAt: string;
}

export interface UserActivityItem {
  _id: string;
  type: string;
  at: string;
  data: Record<string, unknown>;
  otherUser: {
    _id: string;
    name: string;
    profile?: string | null;
    role?: string | null;
  } | null;
}

export interface UserDetailsStats {
  purchases?: {
    successCount?: number;
    coins?: number;
    amount?: number;
    pendingCount?: number;
    failedCount?: number;
  };
  diamondPurchases?: {
    count?: number;
    diamonds?: number;
  };
  gifts?: {
    sentCount?: number;
    diamondsSent?: number;
    coinsSent?: number;
    receivedCount?: number;
    coinsReceived?: number;
  };
  partyShares?: {
    coinsSent?: number;
    coinsReceived?: number;
  };
  adminCredits?: {
    count?: number;
    coins?: number;
    diamonds?: number;
  };
  withdrawals?: {
    count?: number;
    coins?: number;
    rejectedCount?: number;
  };
  calls?: {
    total?: number;
    outgoing?: number;
    incoming?: number;
    connected?: number;
    totalDurationSeconds?: number;
  };
  lives?: {
    count?: number;
    totalDurationSeconds?: number;
    giftCoins?: number;
  };
  partyRooms?: {
    hosted?: number;
  };
  games?: {
    bets?: number;
    coinsBet?: number;
    coinsWon?: number;
  };
  supportTickets?: number;
  referrals?: {
    referredCount?: number;
    referredBy?: {
      referrer?: {
        name?: string;
        profile?: string | null;
        role?: string;
      } | null;
      status?: string;
    } | null;
  };
  blocks?: {
    blocked?: number;
    blockedBy?: number;
  };
}

export interface DashboardUserDetails {
  user: DashboardUserProfile;
  stats: UserDetailsStats;
  recentActivity: {
    total: number;
    items: UserActivityItem[];
  };
}

export interface WalletCreditInput {
  userId: string;
  amount: number;
  currency?: "DIAMOND" | "COIN";
  note: string;
  idempotencyKey: string;
}

export interface WalletCreditResult {
  balance: number;
}

export interface UserActivityPage {
  success: boolean;
  message?: string;
  data: UserActivityItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
}

export interface ModerationHistoryPage {
  success: boolean;
  message?: string;
  data: ModerationRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
}

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardUsers: builder.infiniteQuery<
      DashboardUserCursorPage,
      DashboardUserListQuery,
      string | undefined
    >({
      query: ({ queryArg, pageParam }) => ({
        url: "/dashboard/users",
        params: { ...queryArg.filters, cursor: pageParam },
      }),
      infiniteQueryOptions: {
        initialPageParam: undefined,
        getNextPageParam: (lastPage) =>
          lastPage.pagination.hasMore ? (lastPage.pagination.nextCursor ?? undefined) : undefined,
      },
      providesTags: [{ type: API_TAGS.User, id: "LIST" }],
    }),

    getDashboardUserStatusCounts: builder.query<
      ApiResponse<DashboardUserStatusCounts>,
      Pick<DashboardUserListFilters, "searchTerm" | "role" | "gender">
    >({
      query: (params) => ({
        url: "/dashboard/users/status-counts",
        params,
      }),
      providesTags: [{ type: API_TAGS.User, id: "STATUS_COUNTS" }],
    }),

    getDashboardUserDetails: builder.query<ApiResponse<DashboardUserDetails>, string>({
      query: (id) => `/dashboard/users/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [{ type: API_TAGS.User, id }],
    }),

    creditUserWallet: builder.mutation<ApiResponse<WalletCreditResult>, WalletCreditInput>({
      query: (body) => ({
        url: "/wallet/admin/credit",
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { userId }) => [
        { type: API_TAGS.User, id: userId },
        { type: API_TAGS.User, id: "LIST" },
        { type: API_TAGS.User, id: "STATUS_COUNTS" },
        API_TAGS.Dashboard,
      ],
    }),

    getDashboardUserActivity: builder.query<
      UserActivityPage,
      {
        id: string;
        page: number;
        limit: number;
        category?: UserActivityCategory;
      }
    >({
      query: ({ id, ...params }) => ({
        url: `/dashboard/users/${encodeURIComponent(id)}/activity`,
        params,
      }),
      providesTags: (_result, _error, { id }) => [{ type: API_TAGS.User, id }],
    }),

    banDashboardUser: builder.mutation<
      ApiResponse<UserBanState>,
      { id: string; reason: string }
    >({
      query: ({ id, reason }) => ({
        url: `/dashboard/users/${encodeURIComponent(id)}/ban`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.User, id },
        { type: API_TAGS.User, id: "LIST" },
        { type: API_TAGS.User, id: "STATUS_COUNTS" },
      ],
    }),

    suspendDashboardUser: builder.mutation<
      ApiResponse<UserBanState>,
      { id: string; reason: string; durationDays: number }
    >({
      query: ({ id, ...body }) => ({
        url: `/dashboard/users/${encodeURIComponent(id)}/suspend`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.User, id },
        { type: API_TAGS.User, id: "LIST" },
        { type: API_TAGS.User, id: "STATUS_COUNTS" },
      ],
    }),

    unbanDashboardUser: builder.mutation<
      ApiResponse<UserBanState>,
      { id: string; reason?: string }
    >({
      query: ({ id, reason }) => ({
        url: `/dashboard/users/${encodeURIComponent(id)}/unban`,
        method: "POST",
        body: reason ? { reason } : {},
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.User, id },
        { type: API_TAGS.User, id: "LIST" },
        { type: API_TAGS.User, id: "STATUS_COUNTS" },
      ],
    }),

    getDashboardUserModerationHistory: builder.query<
      ModerationHistoryPage,
      { id: string; page?: number; limit?: number }
    >({
      query: ({ id, page = 1, limit = 20 }) => ({
        url: `/dashboard/users/${encodeURIComponent(id)}/moderation`,
        params: { page, limit },
      }),
      providesTags: (_result, _error, { id }) => [{ type: API_TAGS.User, id }],
    }),
  }),
});

export const {
  useGetDashboardUsersInfiniteQuery,
  useGetDashboardUserStatusCountsQuery,
  useGetDashboardUserDetailsQuery,
  useCreditUserWalletMutation,
  useGetDashboardUserActivityQuery,
  useBanDashboardUserMutation,
  useSuspendDashboardUserMutation,
  useUnbanDashboardUserMutation,
  useGetDashboardUserModerationHistoryQuery,
} = usersApi;
