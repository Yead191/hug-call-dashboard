import { baseApi } from "./baseApi";
import { ApiResponse } from "./api.types";

export interface AgencyRegistrationResult {
  agencyId: string;
  email: string;
  status: "PENDING";
  emailVerified: false;
}

export interface AgencyRegistrationVerificationResult {
  agencyId: string;
  name: string;
  status: "PENDING";
  emailVerified: true;
}

export const agencyRegistrationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    registerAgency: builder.mutation<ApiResponse<AgencyRegistrationResult>, FormData>({
      query: (body) => ({
        url: "/agency/register",
        method: "POST",
        body,
      }),
    }),

    verifyAgencyRegistrationEmail: builder.mutation<
      ApiResponse<AgencyRegistrationVerificationResult>,
      { email: string; oneTimeCode: string }
    >({
      query: (body) => ({
        url: "/agency/register/verify-email",
        method: "POST",
        body,
      }),
    }),

    resendAgencyRegistrationOtp: builder.mutation<
      ApiResponse<{ email: string }>,
      { email: string }
    >({
      query: (body) => ({
        url: "/agency/register/resend-otp",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useRegisterAgencyMutation,
  useVerifyAgencyRegistrationEmailMutation,
  useResendAgencyRegistrationOtpMutation,
} = agencyRegistrationApi;
