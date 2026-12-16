import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";
import { ApiResponse } from "./api.types";
import { NotificationEntity } from "@/mocks/data/mockEntities";
import type { RootState } from "@/app/store";

export type AdminNotificationType = "ADMIN" | "CALL" | "FOLLOW" | "HOST" | "AGENCY";
export type AdminNotificationScreen =
  | "RESERVATION"
  | "CHAT"
  | "CALL"
  | "HOST"
  | "FOLLOW"
  | "AGENCY"
  | "WALLET";

export interface AdminNotification {
  _id: string;
  text: string;
  audience: "ADMIN";
  type?: AdminNotificationType;
  screen?: AdminNotificationScreen;
  referenceId?: string;
  read: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminNotificationQuery {
  page: number;
  limit: number;
  read?: boolean;
}

export interface AdminNotificationResponse {
  success: boolean;
  message?: string;
  data: {
    notifications: AdminNotification[];
    unreadCount: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
}

export interface AdminNotificationMutationResponse {
  success: boolean;
  message?: string;
  data: AdminNotification;
}

export interface AdminNotificationReadAllResponse {
  success: boolean;
  message?: string;
  data: { updated: number };
}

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
    getAdminNotifications: builder.query<AdminNotificationResponse, AdminNotificationQuery>({
      query: ({ page, limit, read }) => ({
        url: "/notifications/admin",
        params: { page, limit, ...(read === undefined ? {} : { read }) },
      }),
      providesTags: (result) => [
        { type: API_TAGS.AdminNotification, id: "LIST" },
        ...(result?.data.notifications ?? []).map(({ _id }) => ({
          type: API_TAGS.AdminNotification,
          id: _id,
        })),
      ],
    }),
    markAdminNotificationRead: builder.mutation<AdminNotificationMutationResponse, string>({
      query: (id) => ({
        url: `/notifications/admin/${encodeURIComponent(id)}/read`,
        method: "PATCH",
      }),
      async onQueryStarted(id, { dispatch, getState, queryFulfilled }) {
        const args = notificationsApi.util.selectCachedArgsForQuery(
          getState() as RootState,
          "getAdminNotifications"
        );
        const patches = args.map((query) =>
          dispatch(
            notificationsApi.util.updateQueryData(
              "getAdminNotifications",
              query,
              (draft) => {
                const notification = draft.data.notifications.find((item) => item._id === id);
                if (notification && !notification.read) {
                  notification.read = true;
                  draft.data.unreadCount = Math.max(0, draft.data.unreadCount - 1);
                }
              }
            )
          )
        );
        try {
          await queryFulfilled;
        } catch {
          patches.forEach((patch) => patch.undo());
        }
      },
      invalidatesTags: [{ type: API_TAGS.AdminNotification, id: "LIST" }],
    }),
    markAllAdminNotificationsRead: builder.mutation<AdminNotificationReadAllResponse, void>({
      query: () => ({
        url: "/notifications/admin/read-all",
        method: "PATCH",
      }),
      async onQueryStarted(_arg, { dispatch, getState, queryFulfilled }) {
        const args = notificationsApi.util.selectCachedArgsForQuery(
          getState() as RootState,
          "getAdminNotifications"
        );
        const patches = args.map((query) =>
          dispatch(
            notificationsApi.util.updateQueryData(
              "getAdminNotifications",
              query,
              (draft) => {
                draft.data.notifications.forEach((notification) => {
                  notification.read = true;
                });
                draft.data.unreadCount = 0;
              }
            )
          )
        );
        try {
          await queryFulfilled;
        } catch {
          patches.forEach((patch) => patch.undo());
        }
      },
      invalidatesTags: [{ type: API_TAGS.AdminNotification, id: "LIST" }],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useMarkAllAsReadMutation,
  useGetAdminNotificationsQuery,
  useMarkAdminNotificationReadMutation,
  useMarkAllAdminNotificationsReadMutation,
} = notificationsApi;
