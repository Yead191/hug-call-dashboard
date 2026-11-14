import { baseApi } from "@/services/api/baseApi";
import { API_TAGS } from "@/services/api/apiTags";
import { ApiResponse, PaginationParams } from "@/services/api/api.types";
import { WithdrawalEntity } from "@/mocks/data/mockEntities";

export const withdrawalsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getWithdrawals: builder.query<ApiResponse<WithdrawalEntity[]>, PaginationParams>({
      query: (params) => ({
        url: "/withdrawals",
        params,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: API_TAGS.Withdrawal, id })),
              { type: API_TAGS.Withdrawal, id: "LIST" },
            ]
          : [{ type: API_TAGS.Withdrawal, id: "LIST" }],
    }),

    approveWithdrawal: builder.mutation<ApiResponse<WithdrawalEntity>, { id: string; notes?: string }>({
      query: ({ id, notes }) => ({
        url: `/withdrawals/${id}/approve`,
        method: "POST",
        body: { notes },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.Withdrawal, id },
        { type: API_TAGS.Withdrawal, id: "LIST" },
      ],
    }),

    rejectWithdrawal: builder.mutation<ApiResponse<WithdrawalEntity>, { id: string; reason: string }>({
      query: ({ id, reason }) => ({
        url: `/withdrawals/${id}/reject`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.Withdrawal, id },
        { type: API_TAGS.Withdrawal, id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetWithdrawalsQuery,
  useApproveWithdrawalMutation,
  useRejectWithdrawalMutation,
} = withdrawalsApi;
