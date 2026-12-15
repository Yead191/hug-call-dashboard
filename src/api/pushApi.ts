import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";
import type { ApiResponse } from "./api.types";

export type PushRole = "USER" | "HOST" | "AGENCY";
export type PushStatus = "QUEUED" | "SENDING" | "COMPLETED" | "FAILED";

export interface PushCampaignCreator {
  _id: string;
  name: string;
  email: string;
  profile?: string | null;
}

export interface PushCampaign {
  _id: string;
  title: string;
  description: string;
  image?: string | null;
  targetRoles: PushRole[];
  status: PushStatus;
  stats: {
    targetUsers: number;
    targetDevices: number;
    sentCount: number;
    failedCount: number;
    invalidTokensRemoved: number;
  };
  error?: string;
  createdBy: string | PushCampaignCreator;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt?: string;
  lastProgressAt?: string;
}

export interface PushCampaignListPage {
  data: PushCampaign[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
}

interface PushCampaignListResponse {
  success: boolean;
  message?: string;
  data: PushCampaign[];
  pagination: PushCampaignListPage["pagination"];
}

export const pushApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    sendPush: builder.mutation<
      PushCampaign,
      { title: string; description: string; targetRoles: PushRole[]; image?: File }
    >({
      query: ({ title, description, targetRoles, image }) => {
        const formData = new FormData();
        formData.append("title", title);
        formData.append("description", description);
        targetRoles.forEach((role) => formData.append("targetRoles", role));
        if (image) formData.append("pushImage", image);
        return { url: "/push-notifications", method: "POST", body: formData };
      },
      transformResponse: (response: ApiResponse<PushCampaign>) => response.data,
      invalidatesTags: [{ type: API_TAGS.PushCampaign, id: "LIST" }],
    }),

    getPushCampaigns: builder.query<
      PushCampaignListPage,
      { page: number; limit: number; status?: PushStatus }
    >({
      query: (params) => ({ url: "/push-notifications", params }),
      transformResponse: (response: PushCampaignListResponse) => ({
        data: response.data,
        pagination: response.pagination,
      }),
      providesTags: (result) => [
        { type: API_TAGS.PushCampaign, id: "LIST" },
        ...(result?.data.map(({ _id }) => ({ type: API_TAGS.PushCampaign, id: _id })) ?? []),
      ],
    }),

    getPushCampaign: builder.query<PushCampaign, string>({
      query: (id) => `/push-notifications/${encodeURIComponent(id)}`,
      transformResponse: (response: ApiResponse<PushCampaign>) => response.data,
      providesTags: (_result, _error, id) => [{ type: API_TAGS.PushCampaign, id }],
    }),
  }),
});

export const {
  useSendPushMutation,
  useGetPushCampaignsQuery,
  useGetPushCampaignQuery,
} = pushApi;
