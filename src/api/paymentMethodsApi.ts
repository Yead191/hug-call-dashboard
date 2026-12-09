import { ApiResponse } from "./api.types";
import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";

export interface PaymentMethod {
  _id: string;
  name: string;
  label: string;
  phoneNumber: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaymentMethodInput {
  name: string;
  label: string;
  phoneNumber: string;
  isActive: boolean;
}

export interface PaymentMethodQuery {
  isActive?: "all" | boolean;
}

interface PaymentMethodListResponse extends ApiResponse<PaymentMethod[]> {
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
}

export const paymentMethodsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPaymentMethods: builder.query<PaymentMethod[], PaymentMethodQuery | void>({
      query: (params) => ({
        url: "/payment-method",
        params: params ?? { isActive: "all" },
      }),
      transformResponse: (response: PaymentMethodListResponse) => {
        if (!Array.isArray(response.data)) {
          throw new Error("The payment-method API returned an invalid list.");
        }
        return response.data;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: API_TAGS.PaymentMethod,
                id: _id,
              })),
              { type: API_TAGS.PaymentMethod, id: "LIST" },
            ]
          : [{ type: API_TAGS.PaymentMethod, id: "LIST" }],
    }),
    createPaymentMethod: builder.mutation<
      ApiResponse<PaymentMethod>,
      PaymentMethodInput
    >({
      query: (body) => ({
        url: "/payment-method",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: API_TAGS.PaymentMethod, id: "LIST" }],
    }),
    updatePaymentMethod: builder.mutation<
      ApiResponse<PaymentMethod>,
      { id: string; changes: Partial<PaymentMethodInput> }
    >({
      query: ({ id, changes }) => ({
        url: `/payment-method/${encodeURIComponent(id)}`,
        method: "PATCH",
        body: changes,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.PaymentMethod, id },
        { type: API_TAGS.PaymentMethod, id: "LIST" },
      ],
    }),
    deletePaymentMethod: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({
        url: `/payment-method/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: API_TAGS.PaymentMethod, id },
        { type: API_TAGS.PaymentMethod, id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetPaymentMethodsQuery,
  useCreatePaymentMethodMutation,
  useUpdatePaymentMethodMutation,
  useDeletePaymentMethodMutation,
} = paymentMethodsApi;
