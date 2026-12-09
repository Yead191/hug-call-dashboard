import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";
import { ApiResponse } from "./api.types";

export type PaymentStatus = "pending" | "success" | "failed";

export interface PaymentUserRef {
  _id?: string;
  name?: string;
  email?: string;
  contact?: string;
  profile?: string | null;
  role?: string;
}

export interface PaymentPackageRef {
  _id?: string;
  name?: string;
  quantity?: number;
  price?: number;
  disCountPercentage?: number;
  isActive?: boolean;
}

export interface PaymentMethodRef {
  _id?: string;
  name?: string;
  label?: string;
  phoneNumber?: string;
  isActive?: boolean;
}

export interface PaymentAdminRequest {
  _id: string;
  user: PaymentUserRef | string;
  package: PaymentPackageRef | string;
  paymentMethod: PaymentMethodRef | string;
  packagePrice: number;
  disCountPercentage: number;
  amount: number;
  quantity: number;
  transactionId: string;
  paymentReceivedPhoneNumber: string;
  paymentStatus: PaymentStatus;
  paymentDate: string;
  reviewedBy?: { _id: string; name: string } | null;
  reviewedAt?: string | null;
  reviewNote?: string | null;
}

export interface PaymentAdminPage {
  success: boolean;
  message?: string;
  data: PaymentAdminRequest[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
}

export interface PaymentAdminQuery {
  paymentStatus?: PaymentStatus;
  searchTerm?: string;
  user?: string;
  paymentMethod?: string;
  page: number;
  limit: number;
}

export const buyRequestsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBuyRequests: builder.query<PaymentAdminPage, PaymentAdminQuery>({
      query: (params) => ({
        url: "/payment/admin",
        params,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ _id }) => ({
                type: API_TAGS.BuyRequest,
                id: _id,
              })),
              { type: API_TAGS.BuyRequest, id: "LIST" },
            ]
          : [{ type: API_TAGS.BuyRequest, id: "LIST" }],
    }),

    approveBuyRequest: builder.mutation<
      ApiResponse<PaymentAdminRequest>,
      {
        id: string;
        status: Extract<PaymentStatus, "success" | "failed">;
        note?: string;
      }
    >({
      query: ({ id, status, note }) => ({
        url: `/payment/admin/${encodeURIComponent(id)}/status`,
        method: "PATCH",
        body: { status, ...(note?.trim() ? { note: note.trim() } : {}) },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.BuyRequest, id },
        { type: API_TAGS.BuyRequest, id: "LIST" },
        API_TAGS.User,
        API_TAGS.Dashboard,
      ],
    }),
  }),
});

export const { useGetBuyRequestsQuery, useApproveBuyRequestMutation } = buyRequestsApi;
