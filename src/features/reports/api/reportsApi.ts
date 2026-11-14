import { baseApi } from "@/services/api/baseApi";
import { API_TAGS } from "@/services/api/apiTags";
import { ApiResponse, PaginationParams } from "@/services/api/api.types";
import { ReportEntity } from "@/mocks/data/mockEntities";

export const reportsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getReports: builder.query<ApiResponse<ReportEntity[]>, PaginationParams>({
      query: (params) => ({
        url: "/reports",
        params,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: API_TAGS.Report, id })),
              { type: API_TAGS.Report, id: "LIST" },
            ]
          : [{ type: API_TAGS.Report, id: "LIST" }],
    }),

    resolveReport: builder.mutation<ApiResponse<ReportEntity>, { id: string; actionTaken: string }>({
      query: ({ id, actionTaken }) => ({
        url: `/reports/${id}/resolve`,
        method: "POST",
        body: { actionTaken },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.Report, id },
        { type: API_TAGS.Report, id: "LIST" },
      ],
    }),
  }),
});

export const { useGetReportsQuery, useResolveReportMutation } = reportsApi;
