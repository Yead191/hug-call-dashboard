import { baseApi } from "@/services/api/baseApi";
import { API_TAGS } from "@/services/api/apiTags";
import { ApiResponse, PaginationParams } from "@/services/api/api.types";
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
