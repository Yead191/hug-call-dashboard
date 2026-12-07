import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";

export interface AdminUserRef {
  _id: string;
  name: string;
  email?: string;
  profile?: string | null;
  role: string;
}

export interface PartyRoomPagination {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface PagedPartyRoomResult<T> {
  data: T[];
  pagination: PartyRoomPagination;
}

export interface PartyRoomRow {
  partyRoomId: string;
  title: string;
  status: "LIVE" | "ENDED";
  host: AdminUserRef;
  hostConnected: boolean;
  startedAt: string;
  endedAt: string | null;
  endReason: "CREATOR_ENDED" | "HOST_DISCONNECTED" | "ADMIN_ENDED" | null;
  durationSeconds: number;
  seatedCount: number;
  audienceCount: number;
  peakAudience: number;
  uniqueViewers: number;
  giftCoins: number;
  giftCount: number;
}

export interface PartyRoomDetails extends PartyRoomRow {
  roomId: string;
  pendingRequests: number;
  seatHistoryCount: number;
  seats: {
    seatId: string;
    user: AdminUserRef;
    seatedAt: string | null;
    seatedSeconds: number;
    connected: boolean;
  }[];
  gifts: {
    successfulGiftCount: number;
    totalGiftValue: number;
    hostGiftValue: number;
    seatGiftValue: number;
    sharedCoins: number;
  };
  topGifters: {
    user: AdminUserRef;
    coins: number;
    gifts: number;
  }[];
}

export interface SeatHistoryRow {
  seatId: string;
  user: AdminUserRef;
  status: "APPROVED" | "LEFT" | "REMOVED";
  requestedAt: string;
  seatedAt: string | null;
  endedAt: string | null;
  seatedSeconds: number;
}

export interface ViewerRow {
  user: AdminUserRef;
  firstJoinedAt: string;
  lastJoinedAt: string;
  joinCount: number;
}

export interface PartyRoomStats {
  liveRooms: number;
  audienceNow: number;
  seatedNow: number;
  roomsToday: number;
  totalRooms: number;
  giftCoinsToday: number;
}

export interface PartyRoomListParams {
  status?: "all" | "LIVE" | "ENDED";
  searchTerm?: string;
  hostId?: string;
  page?: number;
  limit?: number;
}

interface ApiEnvelope<T> {
  data: T;
}

const BASE_URL = "/dashboard/party-rooms";

export const partyRoomsAdminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPartyRoomStats: builder.query<PartyRoomStats, void>({
      query: () => `${BASE_URL}/stats`,
      transformResponse: (response: ApiEnvelope<PartyRoomStats>) => response.data,
      providesTags: [{ type: API_TAGS.PartyRooms, id: "STATS" }],
    }),

    getPartyRooms: builder.query<
      PagedPartyRoomResult<PartyRoomRow>,
      PartyRoomListParams
    >({
      query: (params) => ({ url: BASE_URL, params }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ partyRoomId }) => ({
                type: API_TAGS.PartyRooms,
                id: partyRoomId,
              })),
              { type: API_TAGS.PartyRooms, id: "LIST" },
            ]
          : [{ type: API_TAGS.PartyRooms, id: "LIST" }],
    }),

    getPartyRoom: builder.query<PartyRoomDetails, string>({
      query: (id) => `${BASE_URL}/${encodeURIComponent(id)}`,
      transformResponse: (response: ApiEnvelope<PartyRoomDetails>) => response.data,
      providesTags: (_result, _error, id) => [
        { type: API_TAGS.PartyRooms, id },
      ],
    }),

    getPartyRoomSeats: builder.query<
      PagedPartyRoomResult<SeatHistoryRow>,
      { id: string; page: number; limit: number }
    >({
      query: ({ id, ...params }) => ({
        url: `${BASE_URL}/${encodeURIComponent(id)}/seats`,
        params,
      }),
      providesTags: (_result, _error, { id }) => [
        { type: API_TAGS.PartyRooms, id },
      ],
    }),

    getPartyRoomViewers: builder.query<
      PagedPartyRoomResult<ViewerRow>,
      { id: string; page: number; limit: number }
    >({
      query: ({ id, ...params }) => ({
        url: `${BASE_URL}/${encodeURIComponent(id)}/viewers`,
        params,
      }),
      providesTags: (_result, _error, { id }) => [
        { type: API_TAGS.PartyRooms, id },
      ],
    }),

    endPartyRoom: builder.mutation<unknown, string>({
      query: (id) => ({
        url: `${BASE_URL}/${encodeURIComponent(id)}/end`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: API_TAGS.PartyRooms, id: "LIST" },
        { type: API_TAGS.PartyRooms, id: "STATS" },
        { type: API_TAGS.PartyRooms, id },
      ],
    }),
  }),
});

export const {
  useGetPartyRoomStatsQuery,
  useGetPartyRoomsQuery,
  useGetPartyRoomQuery,
  useGetPartyRoomSeatsQuery,
  useGetPartyRoomViewersQuery,
  useEndPartyRoomMutation,
} = partyRoomsAdminApi;
