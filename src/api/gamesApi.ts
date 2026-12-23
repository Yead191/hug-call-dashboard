import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";
import type { PlaceBetInput } from "@/features/games/shared/types";
import type {
  CarRacingLiveState,
  CarRacingSchedule,
  CarRacingScheduleInput,
  CarRacingScheduleList,
  GameAdminBet,
  GameAdminConfig,
  GameAdminOption,
  GameAdminRound,
  GameApiResponse,
  GameBlockedPlayer,
  GamePagination,
  GameRoundDetail,
  GameStateSnapshot,
  GameStats,
} from "@/features/games/game.types";
import type { RecentResult } from "@/features/games/shared/types";

export type GameType = string;

export interface GameListParams {
  page?: number;
  limit?: number;
  from?: string;
  to?: string;
  userId?: string;
  status?: string;
}

export interface PlayerGameRequest {
  gameType: GameType;
}

export interface PlaceGameBetRequest extends PlayerGameRequest, PlaceBetInput {
  idempotencyKey: string;
  source?: { type: "PARTY_ROOM" | "LIVE" | "OTHER"; id?: string };
}

export interface GameRoundDetailRequest extends GameListParams {
  gameType: GameType;
  roundId: string;
}

export interface GamePlayerBetsRequest extends GameListParams {
  gameType: GameType;
  userId: string;
}

export const gamesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminGameConfigs: builder.query<GameApiResponse<GameAdminConfig[]>, void>({
      query: () => "/games/admin/configs",
      providesTags: [{ type: API_TAGS.Game, id: "CONFIGS" }],
    }),

    getAdminGameConfig: builder.query<
      GameApiResponse<GameAdminConfig>,
      { gameType: GameType }
    >({
      query: ({ gameType }) => `/games/admin/${gameType}/config`,
      providesTags: (_result, _error, { gameType }) => [
        { type: API_TAGS.Game, id: `CONFIG-${gameType}` },
      ],
    }),

    updateAdminGameConfig: builder.mutation<
      GameApiResponse<GameAdminConfig>,
      { gameType: GameType; patch: Partial<GameAdminConfig> }
    >({
      query: ({ gameType, patch }) => ({
        url: `/games/admin/${gameType}/config`,
        method: "PATCH",
        body: patch,
      }),
      invalidatesTags: (_result, _error, { gameType }) => [
        { type: API_TAGS.Game, id: "CONFIGS" },
        { type: API_TAGS.Game, id: `CONFIG-${gameType}` },
      ],
    }),

    getGameStats: builder.query<
      GameApiResponse<GameStats>,
      { gameType: GameType; from: string; to: string }
    >({
      query: ({ gameType, from, to }) => ({
        url: `/games/admin/${gameType}/stats`,
        params: { from, to },
      }),
    }),

    getAdminGameRounds: builder.query<
      GameApiResponse<GameAdminRound[]>,
      { gameType: GameType } & GameListParams
    >({
      query: ({ gameType, ...params }) => ({
        url: `/games/admin/${gameType}/rounds`,
        params,
      }),
    }),

    getAdminGameRound: builder.query<
      GameApiResponse<GameRoundDetail>,
      GameRoundDetailRequest
    >({
      query: ({ gameType, roundId, ...params }) => ({
        url: `/games/admin/${gameType}/rounds/${roundId}`,
        params,
      }),
    }),

    getAdminPlayerGameBets: builder.query<
      GameApiResponse<GameAdminBet[]>,
      GamePlayerBetsRequest
    >({
      query: ({ gameType, ...params }) => ({
        url: `/games/admin/${gameType}/bets`,
        params,
      }),
    }),

    getBlockedGamePlayers: builder.query<
      GameApiResponse<GameBlockedPlayer[]>,
      GameListParams
    >({
      query: (params) => ({
        url: "/games/admin/blocks",
        params,
      }),
      providesTags: [{ type: API_TAGS.Game, id: "BLOCKS" }],
    }),

    blockGamePlayer: builder.mutation<
      GameApiResponse<GameBlockedPlayer>,
      { userId: string; reason?: string }
    >({
      query: (body) => ({
        url: "/games/admin/blocks",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: API_TAGS.Game, id: "BLOCKS" }],
    }),

    unblockGamePlayer: builder.mutation<GameApiResponse<null>, string>({
      query: (userId) => ({
        url: `/games/admin/blocks/${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: API_TAGS.Game, id: "BLOCKS" }],
    }),

    getAdminCarRacingLive: builder.query<GameApiResponse<CarRacingLiveState>, void>({
      query: () => "/games/admin/CAR_RACING/live",
      providesTags: [{ type: API_TAGS.Game, id: "LIVE-CAR_RACING" }],
    }),

    updateAdminCarRacingVehicle: builder.mutation<
      GameApiResponse<GameAdminConfig>,
      { key: string; patch: Partial<Pick<GameAdminOption, "name" | "subtitle" | "color" | "multiplier" | "weight" | "enabled" | "sortOrder">> }
    >({
      query: ({ key, patch }) => ({
        url: `/games/admin/CAR_RACING/vehicles/${encodeURIComponent(key)}`,
        method: "PATCH",
        body: patch,
      }),
      invalidatesTags: [
        { type: API_TAGS.Game, id: "CONFIGS" },
        { type: API_TAGS.Game, id: "CONFIG-CAR_RACING" },
      ],
    }),

    uploadAdminCarRacingVehicleImage: builder.mutation<
      GameApiResponse<GameAdminConfig>,
      { key: string; file: File }
    >({
      query: ({ key, file }) => {
        const body = new FormData();
        body.append("vehicleImage", file);
        return {
          url: `/games/admin/CAR_RACING/vehicles/${encodeURIComponent(key)}/image`,
          method: "POST",
          body,
        };
      },
      invalidatesTags: [
        { type: API_TAGS.Game, id: "CONFIGS" },
        { type: API_TAGS.Game, id: "CONFIG-CAR_RACING" },
      ],
    }),

    deleteAdminCarRacingVehicleImage: builder.mutation<
      GameApiResponse<GameAdminConfig>,
      { key: string }
    >({
      query: ({ key }) => ({
        url: `/games/admin/CAR_RACING/vehicles/${encodeURIComponent(key)}/image`,
        method: "DELETE",
      }),
      invalidatesTags: [
        { type: API_TAGS.Game, id: "CONFIGS" },
        { type: API_TAGS.Game, id: "CONFIG-CAR_RACING" },
      ],
    }),

    getAdminCarRacingSchedules: builder.query<GameApiResponse<CarRacingScheduleList>, void>({
      query: () => "/games/admin/CAR_RACING/schedules",
      providesTags: [{ type: API_TAGS.Game, id: "SCHEDULES-CAR_RACING" }],
    }),

    createAdminCarRacingSchedule: builder.mutation<
      GameApiResponse<CarRacingSchedule>,
      CarRacingScheduleInput
    >({
      query: (body) => ({
        url: "/games/admin/CAR_RACING/schedules",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: API_TAGS.Game, id: "SCHEDULES-CAR_RACING" }],
    }),

    updateAdminCarRacingSchedule: builder.mutation<
      GameApiResponse<CarRacingSchedule>,
      { scheduleId: string; patch: Partial<CarRacingScheduleInput> }
    >({
      query: ({ scheduleId, patch }) => ({
        url: `/games/admin/CAR_RACING/schedules/${encodeURIComponent(scheduleId)}`,
        method: "PATCH",
        body: patch,
      }),
      invalidatesTags: [{ type: API_TAGS.Game, id: "SCHEDULES-CAR_RACING" }],
    }),

    deleteAdminCarRacingSchedule: builder.mutation<GameApiResponse<null>, string>({
      query: (scheduleId) => ({
        url: `/games/admin/CAR_RACING/schedules/${encodeURIComponent(scheduleId)}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: API_TAGS.Game, id: "SCHEDULES-CAR_RACING" }],
    }),

    getPlayerGameState: builder.query<
      GameApiResponse<GameStateSnapshot>,
      PlayerGameRequest
    >({
      query: ({ gameType }) => `/games/${gameType}`,
    }),

    getPlayerGameResults: builder.query<
      GameApiResponse<RecentResult[]>,
      PlayerGameRequest & { limit?: number }
    >({
      query: ({ gameType, limit = 5 }) => ({
        url: `/games/${gameType}/results`,
        params: { limit },
      }),
    }),

    placePlayerGameBet: builder.mutation<
      GameApiResponse<{ balance?: number; optionTotal?: number }>,
      PlaceGameBetRequest
    >({
      query: ({ gameType, roundId, option, amount, idempotencyKey, source }) => {
        const sourceId = typeof source?.id === "string" ? source.id.trim() : "";
        const validSource = source
          ? {
              type: source.type,
              ...(/^[\da-f]{24}$/i.test(sourceId) ? { id: sourceId } : {}),
            }
          : undefined;

        return {
          url: `/games/${gameType}/bets`,
          method: "POST",
          body: {
            roundId,
            ...(option !== undefined ? { option } : {}),
            amount,
            idempotencyKey,
            ...(validSource ? { source: validSource } : {}),
          },
        };
      },
    }),
  }),
});

export const {
  useGetAdminGameConfigsQuery,
  useGetAdminGameConfigQuery,
  useUpdateAdminGameConfigMutation,
  useGetGameStatsQuery,
  useGetAdminGameRoundsQuery,
  useGetAdminGameRoundQuery,
  useGetAdminPlayerGameBetsQuery,
  useGetBlockedGamePlayersQuery,
  useBlockGamePlayerMutation,
  useUnblockGamePlayerMutation,
  useGetPlayerGameStateQuery,
  useGetPlayerGameResultsQuery,
  usePlacePlayerGameBetMutation,
  useGetAdminCarRacingLiveQuery,
  useUpdateAdminCarRacingVehicleMutation,
  useUploadAdminCarRacingVehicleImageMutation,
  useDeleteAdminCarRacingVehicleImageMutation,
  useGetAdminCarRacingSchedulesQuery,
  useCreateAdminCarRacingScheduleMutation,
  useUpdateAdminCarRacingScheduleMutation,
  useDeleteAdminCarRacingScheduleMutation,
} = gamesApi;

export type { GamePagination };
