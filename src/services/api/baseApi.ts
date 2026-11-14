import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { ALL_API_TAGS } from "./apiTags";
import { APP_CONFIG } from "@/config/app.config";

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: APP_CONFIG.apiUrl,
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("Accept", "application/json");
      return headers;
    },
  }),
  tagTypes: ALL_API_TAGS,
  endpoints: () => ({}),
});
