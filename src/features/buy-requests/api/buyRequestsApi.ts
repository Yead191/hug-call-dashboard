import { baseApi } from "@/services/api/baseApi";
import { API_TAGS } from "@/services/api/apiTags";
import { ApiResponse, PaginationParams } from "@/services/api/api.types";
import { BuyRequestEntity } from "@/mocks/data/mockEntities";

export const buyRequestsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBuyRequests: builder.query<ApiResponse<BuyRequestEntity[]>, PaginationParams>({
      query: (params) => ({
        url: "/buy-requests",
        params,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: API_TAGS.BuyRequest, id })),
              { type: API_TAGS.BuyRequest, id: "LIST" },
            ]
          : [{ type: API_TAGS.BuyRequest, id: "LIST" }],
    }),

    approveBuyRequest: builder.mutation<ApiResponse<BuyRequestEntity>, string>({
      query: (id) => ({
        url: `/buy-requests/${id}/approve`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: API_TAGS.BuyRequest, id },
        { type: API_TAGS.BuyRequest, id: "LIST" },
        API_TAGS.User,
      ],
    }),

    rejectBuyRequest: builder.mutation<
      ApiResponse<BuyRequestEntity>,
      { id: string; reason?: string }
    >({
      query: ({ id, reason }) => ({
        url: `/buy-requests/${id}/reject`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.BuyRequest, id },
        { type: API_TAGS.BuyRequest, id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetBuyRequestsQuery,
  useApproveBuyRequestMutation,
  useRejectBuyRequestMutation,
} = buyRequestsApi;
