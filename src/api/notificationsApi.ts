import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";
import { ApiResponse } from "./api.types";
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
