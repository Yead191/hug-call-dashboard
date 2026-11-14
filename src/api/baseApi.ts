import { createApi, BaseQueryFn } from "@reduxjs/toolkit/query/react";
import { ALL_API_TAGS } from "./apiTags";
import { handleMockRequest } from "./mockDataStore";

export interface CustomQueryArgs {
  url: string;
  method?: string;
  body?: unknown;
  params?: unknown;
}

const customBaseQuery: BaseQueryFn<
  string | CustomQueryArgs,
  unknown,
  unknown
> = async (args) => {
  const url = typeof args === "string" ? args : args.url;
  const method = typeof args === "string" ? "GET" : args.method || "GET";
  const body = typeof args === "string" ? undefined : args.body;
  const params = typeof args === "string" ? undefined : args.params;

  // Execute directly against in-memory mock store: ZERO network overhead, zero latency failure
  const response = handleMockRequest(url, method, body, params);

  return { data: response };
};

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: customBaseQuery,
  tagTypes: ALL_API_TAGS,
  endpoints: () => ({}),
});
