import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";

export interface AuditLogRecord {
  _id: string;
  actor?: string | null;
  actorRole?: string | null;
  actorName?: string | null;
  actorEmail?: string | null;
  actionType?: string | null;
  method?: string | null;
  route?: string | null;
  path?: string | null;
  module?: string | null;
  targetId?: string | null;
  statusCode?: number | null;
  success?: boolean | null;
  message?: string | null;
  ip?: string | null;
  durationMs?: number | null;
  createdAt?: string | null;
}

export interface AuditLogListParams {
  page?: number;
  limit?: number;
  searchTerm?: string;
}

export interface AuditLogPage {
  success: boolean;
  message?: string;
  data: AuditLogRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
}

export const auditLogsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAuditLogs: builder.query<AuditLogPage, AuditLogListParams | void>({
      query: (params) => ({
        url: "/admins/audit-logs",
        params: {
          page: params?.page,
          limit: params?.limit,
          searchTerm: params?.searchTerm || undefined,
        },
      }),
      providesTags: (result) => [
        { type: API_TAGS.AuditLog, id: "LIST" },
        ...(result?.data.map(({ _id }) => ({ type: API_TAGS.AuditLog, id: _id })) ?? []),
      ],
    }),
  }),
});

export const { useGetAuditLogsQuery } = auditLogsApi;
