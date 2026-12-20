import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";
import {
  DismissReportBody,
  ReportResponse,
  ReportsListResponse,
  ReportsQuery,
  ReportsStatsResponse,
  ResolveReportBody,
  adaptReportDetails,
  adaptReportRecord,
} from "@/features/reports/types/report.types";

function mapListResponse(response: ReportsListResponse): ReportsListResponse {
  return { ...response, data: response.data.map(adaptReportRecord) };
}

function mapDetailResponse(response: ReportResponse): ReportResponse {
  return { ...response, data: adaptReportDetails(response.data) };
}

export const reportsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getReportsStats: builder.query<ReportsStatsResponse, void>({
      query: () => "/dashboard/reports/stats",
      providesTags: [{ type: API_TAGS.Report, id: "STATS" }],
    }),

    getReports: builder.query<ReportsListResponse, ReportsQuery>({
      query: (params) => ({
        url: "/dashboard/reports",
        params: {
          ...params,
          status: params.status === "ALL" ? "all" : params.status,
          targetType: params.targetType || undefined,
          reason: params.reason || undefined,
          searchTerm: params.searchTerm || undefined,
        },
      }),
      transformResponse: mapListResponse,
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ reportId }) => ({
                type: API_TAGS.Report,
                id: reportId,
              })),
              { type: API_TAGS.Report, id: "LIST" },
            ]
          : [{ type: API_TAGS.Report, id: "LIST" }],
    }),

    getReport: builder.query<ReportResponse, string>({
      query: (id) => `/dashboard/reports/${encodeURIComponent(id)}`,
      transformResponse: mapDetailResponse,
      providesTags: (_result, _error, id) => [{ type: API_TAGS.Report, id }],
    }),

    resolveReport: builder.mutation<
      ReportResponse,
      { id: string; body: ResolveReportBody }
    >({
      query: ({ id, body }) => ({
        url: `/dashboard/reports/${encodeURIComponent(id)}/resolve`,
        method: "PATCH",
        body,
      }),
      transformResponse: mapDetailResponse,
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.Report, id },
        { type: API_TAGS.Report, id: "LIST" },
        { type: API_TAGS.Report, id: "STATS" },
      ],
    }),

    dismissReport: builder.mutation<
      ReportResponse,
      { id: string; body: DismissReportBody }
    >({
      query: ({ id, body }) => ({
        url: `/dashboard/reports/${encodeURIComponent(id)}/dismiss`,
        method: "PATCH",
        body,
      }),
      transformResponse: mapDetailResponse,
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.Report, id },
        { type: API_TAGS.Report, id: "LIST" },
        { type: API_TAGS.Report, id: "STATS" },
      ],
    }),
  }),
});

export const {
  useGetReportsStatsQuery,
  useGetReportsQuery,
  useGetReportQuery,
  useResolveReportMutation,
  useDismissReportMutation,
} = reportsApi;
