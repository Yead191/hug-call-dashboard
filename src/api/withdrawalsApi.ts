import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";
import { ApiResponse } from "./api.types";

export type AdminWithdrawalStatus = "pending" | "approved" | "rejected";

export interface AdminWithdrawalUser {
  _id: string;
  name: string;
  email?: string | null;
  role: string;
  profile?: string | null;
  contact?: string | null;
}

export interface AdminWithdrawalRequest {
  _id: string;
  user: AdminWithdrawalUser;
  coins: number;
  amount: number;
  method: string;
  accountNumber: string;
  status: AdminWithdrawalStatus;
  reviewedBy?: { _id: string; name: string } | null;
  reviewedAt?: string | null;
  payoutTransactionId?: string | null;
  reviewNote?: string | null;
  createdAt: string;
}

export interface AdminWithdrawalPage {
  success: boolean;
  message?: string;
  data: AdminWithdrawalRequest[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
}

export interface AdminWithdrawalQuery {
  status?: AdminWithdrawalStatus;
  user?: string;
  page: number;
  limit: number;
}

export type AdminWithdrawalReview =
  | { id: string; status: "approved"; payoutTransactionId?: string; note?: string }
  | { id: string; status: "rejected"; note?: string };

export const withdrawalsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getWithdrawals: builder.query<AdminWithdrawalPage, AdminWithdrawalQuery>({
      query: (params) => ({
        url: "/withdrawals/admin",
        params,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ _id }) => ({
                type: API_TAGS.Withdrawal,
                id: _id,
              })),
              { type: API_TAGS.Withdrawal, id: "LIST" },
            ]
          : [{ type: API_TAGS.Withdrawal, id: "LIST" }],
    }),

    reviewWithdrawal: builder.mutation<
      ApiResponse<AdminWithdrawalRequest>,
      AdminWithdrawalReview
    >({
      query: ({ id, ...body }) => ({
        url: `/withdrawals/admin/${encodeURIComponent(id)}/status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.Withdrawal, id },
        { type: API_TAGS.Withdrawal, id: "LIST" },
        API_TAGS.Dashboard,
        API_TAGS.User,
      ],
    }),
  }),
});

export const { useGetWithdrawalsQuery, useReviewWithdrawalMutation } = withdrawalsApi;
