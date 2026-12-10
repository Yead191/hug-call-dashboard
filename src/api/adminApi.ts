import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";
import type { AdminPermission } from "@/types/pagePermission.types";

export type AdminPermissionOption = {
  key: AdminPermission;
  label: string;
};

export interface SubAdmin {
  _id: string;
  name: string;
  email: string;
  profile: string | null;
  permissions: AdminPermission[];
  status: "active" | "blocked";
  banReason: string | null;
  bannedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubAdminListParams {
  searchTerm?: string;
  status?: "all" | "active" | "blocked";
  permissions?: AdminPermission[];
  sortBy?: "createdAt" | "name";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export interface SubAdminPage {
  success: boolean;
  message?: string;
  data: SubAdmin[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
}

export interface SubAdminStats {
  total: number;
  active: number;
  blocked: number;
}

export interface CreateSubAdminInput {
  name: string;
  email: string;
  password: string;
  permissions: AdminPermission[];
}

export interface UpdateSubAdminInput {
  name?: string;
  email?: string;
  password?: string;
  permissions: AdminPermission[];
}

export type SubAdminInput = CreateSubAdminInput | UpdateSubAdminInput;

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

interface DeleteSubAdminResponse {
  _id: string;
  unassignedTickets: number;
}

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminPermissions: builder.query<ApiResponse<AdminPermissionOption[]>, void>({
      query: () => "/admins/permissions",
      providesTags: [{ type: API_TAGS.SubAdmin, id: "PERMISSIONS" }],
    }),
    getSubAdminStats: builder.query<ApiResponse<SubAdminStats>, void>({
      query: () => "/admins/stats",
      providesTags: [{ type: API_TAGS.SubAdmin, id: "STATS" }],
    }),
    getSubAdmins: builder.query<SubAdminPage, SubAdminListParams>({
      query: ({ permissions, ...params }) => ({
        url: "/admins",
        params: {
          ...params,
          permissions: permissions?.length ? permissions.join(",") : undefined,
        },
      }),
      providesTags: (result) => [
        { type: API_TAGS.SubAdmin, id: "LIST" },
        ...(result?.data.map(({ _id }) => ({ type: API_TAGS.SubAdmin, id: _id })) ?? []),
      ],
    }),
    getSupportAssignableAdmins: builder.query<SubAdminPage, void>({
      query: () => ({
        url: "/admins",
        params: {
          status: "active",
          permissions: "SUPPORT",
          limit: 100,
          sortBy: "name",
          sortOrder: "asc",
        },
      }),
      providesTags: [{ type: API_TAGS.SubAdmin, id: "SUPPORT_ASSIGNEES" }],
    }),
    getSubAdmin: builder.query<ApiResponse<SubAdmin>, string>({
      query: (id) => `/admins/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [{ type: API_TAGS.SubAdmin, id }],
    }),
    createSubAdmin: builder.mutation<ApiResponse<SubAdmin>, CreateSubAdminInput>({
      query: (body) => ({ url: "/admins", method: "POST", body }),
      invalidatesTags: [
        { type: API_TAGS.SubAdmin, id: "LIST" },
        { type: API_TAGS.SubAdmin, id: "STATS" },
        { type: API_TAGS.SubAdmin, id: "SUPPORT_ASSIGNEES" },
      ],
    }),
    updateSubAdmin: builder.mutation<
      ApiResponse<SubAdmin>,
      { id: string; body: UpdateSubAdminInput }
    >({
      query: ({ id, body }) => ({
        url: `/admins/${encodeURIComponent(id)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.SubAdmin, id },
        { type: API_TAGS.SubAdmin, id: "LIST" },
        { type: API_TAGS.SubAdmin, id: "STATS" },
        { type: API_TAGS.SubAdmin, id: "SUPPORT_ASSIGNEES" },
      ],
    }),
    setSubAdminStatus: builder.mutation<
      ApiResponse<SubAdmin>,
      { id: string; status: "active" | "blocked"; reason?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/admins/${encodeURIComponent(id)}/status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.SubAdmin, id },
        { type: API_TAGS.SubAdmin, id: "LIST" },
        { type: API_TAGS.SubAdmin, id: "STATS" },
        { type: API_TAGS.SubAdmin, id: "SUPPORT_ASSIGNEES" },
      ],
    }),
    deleteSubAdmin: builder.mutation<
      ApiResponse<DeleteSubAdminResponse>,
      string
    >({
      query: (id) => ({
        url: `/admins/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: [
        { type: API_TAGS.SubAdmin, id: "LIST" },
        { type: API_TAGS.SubAdmin, id: "STATS" },
        { type: API_TAGS.SubAdmin, id: "SUPPORT_ASSIGNEES" },
      ],
    }),
  }),
});

export const {
  useGetAdminPermissionsQuery,
  useGetSubAdminStatsQuery,
  useGetSubAdminsQuery,
  useGetSupportAssignableAdminsQuery,
  useGetSubAdminQuery,
  useCreateSubAdminMutation,
  useUpdateSubAdminMutation,
  useSetSubAdminStatusMutation,
  useDeleteSubAdminMutation,
} = adminApi;
