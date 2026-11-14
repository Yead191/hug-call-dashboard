import { baseApi } from "@/services/api/baseApi";
import { API_TAGS } from "@/services/api/apiTags";
import { ApiResponse, PaginationParams } from "@/services/api/api.types";
import { AgencyEntity } from "@/mocks/data/mockEntities";

export const agenciesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAgencies: builder.query<ApiResponse<AgencyEntity[]>, PaginationParams>({
      query: (params) => ({
        url: "/agencies",
        params,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: API_TAGS.Agency, id })),
              { type: API_TAGS.Agency, id: "LIST" },
            ]
          : [{ type: API_TAGS.Agency, id: "LIST" }],
    }),
  }),
});

export const { useGetAgenciesQuery } = agenciesApi;
