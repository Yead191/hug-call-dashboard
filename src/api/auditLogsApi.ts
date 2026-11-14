import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";
import { ApiResponse, PaginationParams } from "./api.types";
import { AuditLogEntity } from "@/mocks/data/mockEntities";

export const auditLogsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAuditLogs: builder.query<ApiResponse<AuditLogEntity[]>, PaginationParams>({
      query: (params) => ({
        url: "/audit-logs",
        params,
      }),
      providesTags: [API_TAGS.AuditLog],
    }),
  }),
});

export const { useGetAuditLogsQuery } = auditLogsApi;
