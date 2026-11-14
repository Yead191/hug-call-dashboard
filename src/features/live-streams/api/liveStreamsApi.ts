import { baseApi } from "@/services/api/baseApi";
import { API_TAGS } from "@/services/api/apiTags";
import { ApiResponse, PaginationParams } from "@/services/api/api.types";
import { LiveStreamEntity } from "@/mocks/data/mockEntities";

export const liveStreamsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getLiveStreams: builder.query<ApiResponse<LiveStreamEntity[]>, PaginationParams>({
      query: (params) => ({
        url: "/live-streams",
        params,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: API_TAGS.LiveStream, id })),
              { type: API_TAGS.LiveStream, id: "LIST" },
            ]
          : [{ type: API_TAGS.LiveStream, id: "LIST" }],
    }),

    terminateStream: builder.mutation<ApiResponse<LiveStreamEntity>, { id: string; reason: string }>({
      query: ({ id, reason }) => ({
        url: `/live-streams/${id}/terminate`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.LiveStream, id },
        { type: API_TAGS.LiveStream, id: "LIST" },
      ],
    }),
  }),
});

export const { useGetLiveStreamsQuery, useTerminateStreamMutation } = liveStreamsApi;
