import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";

export type HostStatusFilter = "all" | "active" | "banned" | "suspended";
export type HostSortBy =
  | "createdAt"
  | "name"
  | "hostLevel"
  | "coins"
  | "totalCoinsReceived"
  | "totalFollowers";

export interface DashboardHost {
  _id: string;
  name: string;
  email?: string | null;
  contact?: string | null;
  profile?: string | null;
  hostLevel: number;
  hostLive: boolean;
  callRate?: number;
  coins: number;
  totalCoinsReceived: number;
  totalFollowers: number;
  isBanned: boolean;
  banType?: string | null;
  banReason?: string | null;
  bannedUntil?: string | null;
  agency?: { agencyId: string; name: string; status?: string; joinedAt?: string } | null;
  totalLives: number;
  pendingReports: number;
  createdAt: string;
  gender?: string | null;
  hostStatus?: string;
}

export interface HostsPagination {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface HostsPage<T = DashboardHost> {
  data: T[];
  pagination: HostsPagination;
}

export interface HostsQuery {
  searchTerm?: string;
  status?: HostStatusFilter;
  liveNow?: boolean;
  inAgency?: boolean;
  agencyId?: string;
  hostLevel?: number;
  gender?: string;
  sortBy?: HostSortBy;
  sortOrder?: "asc" | "desc";
  page: number;
  limit: number;
}

export interface HostsStats {
  totalHosts: number;
  activeHosts: number;
  liveNow: number;
  banned: number;
  suspended: number;
  inAgency: number;
  pendingApplications: number;
  newThisMonth: number;
}

export interface HostLive {
  liveId: string;
  title: string;
  status: string;
  startedAt?: string | null;
  endedAt?: string | null;
  durationSeconds?: number;
  viewerCount?: number;
  totalViews?: number;
  uniqueViewers?: number;
  peakViewers?: number;
  giftCoins?: number;
  giftCount?: number;
  pendingReports?: number;
}

export interface HostEarnings {
  from: string;
  to: string;
  totalCoins: number;
  byType: Array<{ type: string; coins: number; count: number }>;
  byDay: Array<{ date: string; coins: number }>;
}

export interface HostModeration {
  _id: string;
  action: "BAN" | "SUSPEND" | "UNBAN" | "HOST_REVOKED" | string;
  reason?: string | null;
  durationDays?: number | null;
  by?: { name?: string; email?: string } | null;
  createdAt: string;
}

export interface HostReport {
  reportId: string;
  targetType: string;
  reason: string;
  description?: string | null;
  status: string;
  createdAt: string;
  reporter?: { name?: string; profile?: string };
}

export interface HostDetails {
  host: DashboardHost & {
    dateOfBirth?: string | null;
    location?: string | null;
    country?: string | null;
  };
  agency: DashboardHost["agency"];
  currentLive: { liveId: string; title: string; status: string; startedAt: string } | null;
  stats: {
    lives: { total: number; totalSeconds: number; totalViews: number; giftCoins: number };
    calls: { received: number; answered: number; totalSeconds: number; billedMinutes: number };
    earnings: {
      totalCoins: number;
      byType: Record<string, { coins: number; count: number }>;
    };
    reports: { total: number; PENDING: number; RESOLVED: number; DISMISSED: number };
  };
}

export interface HostMutationResult {
  userId: string;
  isBanned: boolean;
  banType?: string | null;
  banReason?: string | null;
  bannedAt?: string | null;
  bannedUntil?: string | null;
  endedLiveId?: string | null;
}

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: HostsPagination;
}

function unwrap<T>(response: ApiEnvelope<T>): T {
  return response.data;
}

export const hostsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getHostsStats: builder.query<HostsStats, void>({
      query: () => "/dashboard/hosts/stats",
      transformResponse: (response: ApiEnvelope<HostsStats>) => unwrap(response),
      providesTags: [{ type: API_TAGS.Host, id: "STATS" }],
    }),
    getHosts: builder.query<HostsPage, HostsQuery>({
      query: (params) => ({
        url: "/dashboard/hosts",
        params: Object.fromEntries(
          Object.entries(params).filter(([, value]) => value !== undefined && value !== ""),
        ),
      }),
      transformResponse: (response: ApiEnvelope<DashboardHost[]>) => ({
        data: response.data,
        pagination: response.pagination ?? { page: 1, limit: 20, total: response.data.length, totalPage: 1 },
      }),
      providesTags: (result) => [
        { type: API_TAGS.Host, id: "LIST" },
        ...(result?.data.map(({ _id }) => ({ type: API_TAGS.Host, id: _id })) ?? []),
      ],
    }),
    getHostDetails: builder.query<HostDetails, string>({
      query: (id) => `/dashboard/hosts/${encodeURIComponent(id)}`,
      transformResponse: (response: ApiEnvelope<HostDetails>) => unwrap(response),
      providesTags: (_result, _error, id) => [{ type: API_TAGS.Host, id }],
    }),
    getHostLives: builder.query<HostsPage<HostLive>, { id: string; status?: string; page?: number; limit?: number }>({
      query: ({ id, ...params }) => ({
        url: `/dashboard/hosts/${encodeURIComponent(id)}/lives`,
        params,
      }),
      transformResponse: (response: ApiEnvelope<HostLive[]>) => ({
        data: response.data,
        pagination: response.pagination ?? { page: 1, limit: 20, total: response.data.length, totalPage: 1 },
      }),
      providesTags: (_result, _error, { id }) => [{ type: API_TAGS.Host, id: `${id}-lives` }],
    }),
    getHostEarnings: builder.query<HostEarnings, { id: string; from?: string; to?: string }>({
      query: ({ id, ...params }) => ({
        url: `/dashboard/hosts/${encodeURIComponent(id)}/earnings`,
        params,
      }),
      transformResponse: (response: ApiEnvelope<HostEarnings>) => unwrap(response),
      providesTags: (_result, _error, { id }) => [{ type: API_TAGS.Host, id: `${id}-earnings` }],
    }),
    getHostModeration: builder.query<HostModeration[], string>({
      query: (id) => `/dashboard/hosts/${encodeURIComponent(id)}/moderation`,
      transformResponse: (response: ApiEnvelope<HostModeration[]>) => unwrap(response),
      providesTags: (_result, _error, id) => [{ type: API_TAGS.Host, id: `${id}-moderation` }],
    }),
    getHostReports: builder.query<HostsPage<HostReport>, { id: string; page: number; limit: number }>({
      query: ({ id, page, limit }) => ({
        url: "/dashboard/reports",
        params: { reportedUserId: id, page, limit },
      }),
      transformResponse: (response: ApiEnvelope<HostReport[]>) => ({
        data: response.data,
        pagination: response.pagination ?? { page: 1, limit: 20, total: response.data.length, totalPage: 1 },
      }),
      providesTags: (_result, _error, { id }) => [{ type: API_TAGS.Host, id: `${id}-reports` }],
    }),
    moderateHost: builder.mutation<HostMutationResult, {
      id: string;
      action: "ban" | "suspend" | "unban";
      reason?: string;
      durationDays?: number;
    }>({
      query: ({ id, action, reason, durationDays }) => ({
        url: `/dashboard/hosts/${encodeURIComponent(id)}/${action}`,
        method: "POST",
        body: {
          ...(reason ? { reason } : {}),
          ...(durationDays !== undefined ? { durationDays } : {}),
        },
      }),
      transformResponse: (response: ApiEnvelope<HostMutationResult>) => unwrap(response),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.Host, id },
        { type: API_TAGS.Host, id: "LIST" },
        { type: API_TAGS.Host, id: "STATS" },
        { type: API_TAGS.Host, id: `${id}-moderation` },
        { type: API_TAGS.Host, id: `${id}-lives` },
      ],
    }),
    revokeHost: builder.mutation<HostMutationResult, { id: string; reason: string }>({
      query: ({ id, reason }) => ({
        url: `/dashboard/hosts/${encodeURIComponent(id)}/revoke-host`,
        method: "POST",
        body: { reason },
      }),
      transformResponse: (response: ApiEnvelope<HostMutationResult>) => unwrap(response),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.Host, id },
        { type: API_TAGS.Host, id: "LIST" },
        { type: API_TAGS.Host, id: "STATS" },
        { type: API_TAGS.Host, id: `${id}-moderation` },
      ],
    }),
  }),
});

export const {
  useGetHostsStatsQuery,
  useGetHostsQuery,
  useGetHostDetailsQuery,
  useGetHostLivesQuery,
  useGetHostEarningsQuery,
  useGetHostModerationQuery,
  useGetHostReportsQuery,
  useModerateHostMutation,
  useRevokeHostMutation,
} = hostsApi;
