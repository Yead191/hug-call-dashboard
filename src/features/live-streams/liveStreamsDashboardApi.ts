import { baseApi } from "@/api/baseApi";
import { API_TAGS } from "@/api/apiTags";

export type DashboardLiveStatus = "LIVE" | "ENDED" | "FAILED" | "ENDING" | "FINALIZING";

export interface DashboardLiveHost {
  _id: string;
  name: string;
  profile?: string | null;
  hostLevel?: number;
  isBanned?: boolean;
  email?: string;
}

export interface DashboardLive {
  liveId: string;
  title: string;
  status: DashboardLiveStatus;
  host: DashboardLiveHost;
  hostConnected?: boolean;
  callRatePerMinute?: number;
  paused?: boolean;
  pauseReason?: "CALL" | "HOST" | null;
  startedAt: string;
  endedAt?: string | null;
  endReason?: string | null;
  durationSeconds: number;
  viewerCount: number;
  totalViews: number;
  uniqueViewers: number;
  peakViewers: number;
  giftCoins: number;
  giftCount: number;
  pendingReports: number;
  roomId?: string;
  failureReason?: string | null;
  commentCount?: number;
  totalReports?: number;
  topGifters?: Array<{ user: DashboardLiveHost; coins: number; gifts: number }>;
}

export interface DashboardLiveStats {
  liveNow: number;
  viewersNow: number;
  livesToday: number;
  totalLives: number;
  giftCoinsToday: number;
  pendingReports: number;
}

export interface DashboardLiveComment {
  commentId: string;
  user: DashboardLiveHost;
  message: string;
  moderationStatus: "VISIBLE" | "HIDDEN";
  createdAt: string;
}

export interface DashboardLiveGift {
  transactionId: string;
  sender: DashboardLiveHost;
  giftName: string;
  giftEmoji?: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  createdAt: string;
}

export interface DashboardPagination {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface DashboardListResponse<T> {
  success: boolean;
  message?: string;
  data: T[];
  pagination: DashboardPagination;
}

export interface DashboardDataResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface DashboardLiveListParams {
  status?: "all" | "LIVE" | "ENDED" | "FAILED";
  searchTerm?: string;
  hostId?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export const liveStreamsDashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardLiveStats: builder.query<DashboardDataResponse<DashboardLiveStats>, void>({
      query: () => "/dashboard/lives/stats",
      providesTags: [API_TAGS.LiveStream],
    }),
    getDashboardLives: builder.query<DashboardListResponse<DashboardLive>, DashboardLiveListParams>(
      {
        query: (params) => ({ url: "/dashboard/lives", params }),
        providesTags: (result) =>
          result
            ? [
                ...result.data.map(({ liveId }) => ({ type: API_TAGS.LiveStream, id: liveId })),
                { type: API_TAGS.LiveStream, id: "LIST" },
              ]
            : [{ type: API_TAGS.LiveStream, id: "LIST" }],
      }
    ),
    getDashboardLive: builder.query<DashboardDataResponse<DashboardLive>, string>({
      query: (liveId) => `/dashboard/lives/${encodeURIComponent(liveId)}`,
      providesTags: (_result, _error, liveId) => [{ type: API_TAGS.LiveStream, id: liveId }],
    }),
    getDashboardLiveComments: builder.query<
      DashboardListResponse<DashboardLiveComment> | DashboardDataResponse<DashboardLiveComment[]>,
      { liveId: string; moderationStatus?: "VISIBLE" | "HIDDEN" }
    >({
      query: ({ liveId, moderationStatus }) => ({
        url: `/dashboard/lives/${encodeURIComponent(liveId)}/comments`,
        params: moderationStatus ? { moderationStatus } : undefined,
      }),
      providesTags: (_result, _error, { liveId }) => [{ type: API_TAGS.LiveStream, id: liveId }],
    }),
    getDashboardLiveGifts: builder.query<
      DashboardListResponse<DashboardLiveGift> | DashboardDataResponse<DashboardLiveGift[]>,
      string
    >({
      query: (liveId) => `/dashboard/lives/${encodeURIComponent(liveId)}/gifts`,
      providesTags: (_result, _error, liveId) => [{ type: API_TAGS.LiveStream, id: liveId }],
    }),
    endDashboardLive: builder.mutation<
      DashboardDataResponse<DashboardLive>,
      { liveId: string; reason?: string }
    >({
      query: ({ liveId, reason }) => ({
        url: `/dashboard/lives/${encodeURIComponent(liveId)}/end`,
        method: "POST",
        body: reason?.trim() ? { reason: reason.trim() } : {},
      }),
      invalidatesTags: (_result, _error, { liveId }) => [
        { type: API_TAGS.LiveStream, id: liveId },
        { type: API_TAGS.LiveStream, id: "LIST" },
        API_TAGS.LiveStream,
      ],
    }),
  }),
});

export const {
  useGetDashboardLiveStatsQuery,
  useGetDashboardLivesQuery,
  useGetDashboardLiveQuery,
  useGetDashboardLiveCommentsQuery,
  useGetDashboardLiveGiftsQuery,
  useEndDashboardLiveMutation,
} = liveStreamsDashboardApi;

export function getDashboardRows<T>(
  response: DashboardListResponse<T> | DashboardDataResponse<T[]> | undefined
): T[] {
  if (!response) return [];
  return Array.isArray(response.data) ? response.data : [];
}

export function getDashboardPagination(
  response: DashboardListResponse<unknown> | undefined
): { page: number; limit: number; total: number; totalPages: number } | undefined {
  if (!response?.pagination) return undefined;
  const { page, limit, total, totalPage } = response.pagination;
  return { page, limit, total, totalPages: totalPage };
}
