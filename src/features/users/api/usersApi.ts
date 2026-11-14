import { baseApi } from "@/services/api/baseApi";
import { API_TAGS } from "@/services/api/apiTags";
import { ApiResponse, PaginationParams } from "@/services/api/api.types";
import { PlatformUserEntity } from "@/mocks/data/mockEntities";

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<ApiResponse<PlatformUserEntity[]>, PaginationParams>({
      query: (params) => ({
        url: "/users",
        params,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: API_TAGS.User, id })),
              { type: API_TAGS.User, id: "LIST" },
            ]
          : [{ type: API_TAGS.User, id: "LIST" }],
    }),

    getUserById: builder.query<ApiResponse<PlatformUserEntity>, string>({
      query: (id) => `/users/${id}`,
      providesTags: (_result, _error, id) => [{ type: API_TAGS.User, id }],
    }),

    banUser: builder.mutation<ApiResponse<PlatformUserEntity>, { id: string; reason: string }>({
      query: ({ id, reason }) => ({
        url: `/users/${id}/ban`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.User, id },
        { type: API_TAGS.User, id: "LIST" },
        API_TAGS.Ban,
      ],
    }),

    suspendUser: builder.mutation<
      ApiResponse<PlatformUserEntity>,
      { id: string; durationDays: number; reason: string }
    >({
      query: ({ id, durationDays, reason }) => ({
        url: `/users/${id}/suspend`,
        method: "POST",
        body: { durationDays, reason },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.User, id },
        { type: API_TAGS.User, id: "LIST" },
        API_TAGS.Suspension,
      ],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useBanUserMutation,
  useSuspendUserMutation,
} = usersApi;
