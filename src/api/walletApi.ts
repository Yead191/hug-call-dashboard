import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";
import { ApiResponse } from "./api.types";

export interface WalletSettings {
  commissionPercent: number;
  updatedBy?: { _id: string; name: string } | null;
  updatedAt?: string;
}

export interface WithdrawalMinimumSettings {
  minCoins: number;
  methods: string[];
  updatedBy?: { _id: string; name: string } | string | null;
  updatedAt?: string;
}

export type WithdrawalSettingsUpdate =
  | { minCoins: number; methods?: string[] }
  | { methods: string[]; minCoins?: number };

type WalletSettingsResponse = ApiResponse<WalletSettings>;
type WithdrawalMinimumResponse = ApiResponse<WithdrawalMinimumSettings>;

export const walletApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getWalletSettings: builder.query<WalletSettings, void>({
      query: () => "/wallet/settings",
      transformResponse: (response: WalletSettingsResponse) => response.data,
      providesTags: [API_TAGS.Settings],
    }),
    updateWalletSettings: builder.mutation<
      WalletSettings,
      Pick<WalletSettings, "commissionPercent">
    >({
      query: (body) => ({
        url: "/wallet/settings",
        method: "PATCH",
        body,
      }),
      transformResponse: (response: WalletSettingsResponse) => response.data,
      invalidatesTags: [API_TAGS.Settings],
    }),
    getWithdrawalMinimumSettings: builder.query<WithdrawalMinimumSettings, void>({
      query: () => "/withdrawals/settings",
      transformResponse: (response: WithdrawalMinimumResponse) => response.data,
      providesTags: [API_TAGS.Settings],
    }),
    updateWithdrawalMinimumSettings: builder.mutation<
      WithdrawalMinimumSettings,
      WithdrawalSettingsUpdate
    >({
      query: (body) => ({
        url: "/withdrawals/settings",
        method: "PATCH",
        body,
      }),
      transformResponse: (response: WithdrawalMinimumResponse) => response.data,
      invalidatesTags: [API_TAGS.Settings],
    }),
  }),
});

export const {
  useGetWalletSettingsQuery,
  useUpdateWalletSettingsMutation,
  useGetWithdrawalMinimumSettingsQuery,
  useUpdateWithdrawalMinimumSettingsMutation,
} = walletApi;
