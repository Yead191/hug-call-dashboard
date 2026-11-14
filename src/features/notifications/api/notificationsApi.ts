import { baseApi } from "@/services/api/baseApi";
import { API_TAGS } from "@/services/api/apiTags";
import { ApiResponse } from "@/services/api/api.types";
import { NotificationEntity } from "@/mocks/data/mockEntities";

export const notificationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query<ApiResponse<NotificationEntity[]>, void>({
      query: () => "/notifications",
      providesTags: [API_TAGS.Notification],
    }),
    markAllAsRead: builder.mutation<ApiResponse<NotificationEntity[]>, void>({
      query: () => ({
        url: "/notifications/read-all",
        method: "POST",
      }),
      invalidatesTags: [API_TAGS.Notification],
    }),
  }),
});

export const { useGetNotificationsQuery, useMarkAllAsReadMutation } = notificationsApi;
