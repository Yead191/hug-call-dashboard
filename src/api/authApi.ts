import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";
import { ApiResponse } from "./api.types";
import {
  AdminLoginRequest,
  AuthTokensPayload,
  RefreshTokenRequest,
  UserProfileDto,
} from "@/types/auth.types";

export type { AdminLoginRequest };

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<
      ApiResponse<AuthTokensPayload>,
      { email: string; password: string }
    >({
      query: (credentials) => ({
        url: "/auth/admin-login",
        method: "POST",
        body: credentials,
      }),
      invalidatesTags: [API_TAGS.Auth],
    }),

    refreshToken: builder.mutation<
      ApiResponse<AuthTokensPayload>,
      RefreshTokenRequest
    >({
      query: (body) => ({
        url: "/auth/refresh-token",
        method: "POST",
        body,
      }),
    }),

    getProfile: builder.query<ApiResponse<UserProfileDto>, void>({
      query: () => ({
        url: "/user/profile",
        method: "GET",
      }),
      providesTags: [API_TAGS.Auth],
    }),

    forgotPassword: builder.mutation<ApiResponse<null>, { email: string }>({
      query: (body) => ({
        url: "/auth/forgot-password",
        method: "POST",
        body,
      }),
    }),

    resetPassword: builder.mutation<
      ApiResponse<null>,
      { token: string; password: string }
    >({
      query: (body) => ({
        url: "/auth/reset-password",
        method: "POST",
        body,
      }),
    }),

    verifyOtp: builder.mutation<ApiResponse<null>, { code: string }>({
      query: (body) => ({
        url: "/auth/verify-otp",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useRefreshTokenMutation,
  useGetProfileQuery,
  useLazyGetProfileQuery,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useVerifyOtpMutation,
} = authApi;
