import { baseApi } from "@/services/api/baseApi";
import { API_TAGS } from "@/services/api/apiTags";
import { ApiResponse } from "@/services/api/api.types";

export interface PlatformSettingsData {
  platformName: string;
  maintenanceMode: boolean;
  minimumWithdrawalMinor: number;
  platformCommissionRate: number;
  registrationEnabled: boolean;
  streamAutoModeration: boolean;
  contactEmail: string;
}

export const settingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSettings: builder.query<ApiResponse<PlatformSettingsData>, void>({
      query: () => "/settings",
      providesTags: [API_TAGS.Settings],
    }),
    updateSettings: builder.mutation<ApiResponse<PlatformSettingsData>, Partial<PlatformSettingsData>>({
      query: (body) => ({
        url: "/settings",
        method: "PUT",
        body,
      }),
      invalidatesTags: [API_TAGS.Settings],
    }),
  }),
});

export const { useGetSettingsQuery, useUpdateSettingsMutation } = settingsApi;
