import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";

export type HostApplicationStatus = "pending" | "approved" | "rejected";

export interface HostApplication {
  _id: string;
  name: string;
  email: string;
  contact?: string | null;
  profile?: string | null;
  faceVerificationVideo?: string | null;
  gender?: "MALE" | "FEMALE" | string | null;
  dateOfBirth?: string | null;
  city?: string | null;
  country?: string | null;
  location?: string | null;
  role: "USER" | "HOST";
  host?: boolean;
  hostStatus: HostApplicationStatus;
  hostAppliedAt: string;
  verified?: boolean;
  isBanned?: boolean;
  createdAt: string;
}

export interface HostApplicationsPage {
  success: boolean;
  message?: string;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
  data: HostApplication[];
}

export interface HostApplicationsQuery {
  status?: HostApplicationStatus;
  searchTerm?: string;
  page: number;
  limit: number;
}

interface HostApplicationMutationResponse {
  success: boolean;
  message: string;
  data: HostApplication;
}

interface HostApplicationDeleteResponse {
  success: boolean;
  message: string;
  data: {
    _id: string;
    deleted: boolean;
  };
}

export const hostVerificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getHostApplications: builder.query<HostApplicationsPage, HostApplicationsQuery>({
      query: (params) => ({
        url: "/user/host-verify",
        params,
      }),
      providesTags: [{ type: API_TAGS.Host, id: "VERIFICATION_LIST" }],
    }),

    reviewHostApplication: builder.mutation<
      HostApplicationMutationResponse,
      { userId: string; hostStatus: Extract<HostApplicationStatus, "approved" | "rejected"> }
    >({
      query: ({ userId, hostStatus }) => ({
        url: `/user/host-verify/${encodeURIComponent(userId)}`,
        method: "PATCH",
        body: { hostStatus },
      }),
      invalidatesTags: [
        { type: API_TAGS.Host, id: "VERIFICATION_LIST" },
        API_TAGS.Dashboard,
      ],
    }),

    deleteHostApplication: builder.mutation<HostApplicationDeleteResponse, string>({
      query: (userId) => ({
        url: `/user/host-verify/${encodeURIComponent(userId)}`,
        method: "DELETE",
      }),
      invalidatesTags: [
        { type: API_TAGS.Host, id: "VERIFICATION_LIST" },
        API_TAGS.Dashboard,
      ],
    }),
  }),
});

export const {
  useGetHostApplicationsQuery,
  useReviewHostApplicationMutation,
  useDeleteHostApplicationMutation,
} = hostVerificationApi;
