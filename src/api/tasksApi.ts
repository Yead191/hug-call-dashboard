import { baseApi } from "./baseApi";
import { API_TAGS } from "./apiTags";
import type { AdminTask, AdminTaskEvent, AdminTaskInput, AdminTaskUpdate } from "@/features/tasks/types/task.types";

type ApiList<T> = T[] | { data: T[] };
type ApiEntity<T extends object> = T | { data: T };

function unwrapList<T>(response: ApiList<T>): T[] {
  return Array.isArray(response) ? response : response.data;
}

function unwrapEntity<T extends object>(response: ApiEntity<T>): T {
  return "data" in response ? response.data : response;
}

export const tasksApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminTaskEvents: builder.query<AdminTaskEvent[], void>({
      query: () => "/tasks/admin/events",
      transformResponse: (response: ApiList<AdminTaskEvent>) => unwrapList(response),
      providesTags: [{ type: API_TAGS.Task, id: "EVENTS" }],
    }),
    getAdminTasks: builder.query<AdminTask[], void>({
      query: () => "/tasks/admin",
      transformResponse: (response: ApiList<AdminTask>) => unwrapList(response),
      providesTags: (result) => [
        { type: API_TAGS.Task, id: "LIST" },
        ...(result?.map(({ _id }) => ({ type: API_TAGS.Task, id: _id })) ?? []),
      ],
    }),
    createAdminTask: builder.mutation<AdminTask, AdminTaskInput>({
      query: (body) => ({ url: "/tasks/admin", method: "POST", body }),
      transformResponse: (response: ApiEntity<AdminTask>) => unwrapEntity(response),
      invalidatesTags: [{ type: API_TAGS.Task, id: "LIST" }],
    }),
    updateAdminTask: builder.mutation<
      AdminTask,
      { id: string; changes: AdminTaskUpdate }
    >({
      query: ({ id, changes }) => ({
        url: `/tasks/admin/${encodeURIComponent(id)}`,
        method: "PATCH",
        body: changes,
      }),
      transformResponse: (response: ApiEntity<AdminTask>) => unwrapEntity(response),
      invalidatesTags: (_result, _error, { id }) => [
        { type: API_TAGS.Task, id },
        { type: API_TAGS.Task, id: "LIST" },
      ],
    }),
    deleteAdminTask: builder.mutation<void, string>({
      query: (id) => ({
        url: `/tasks/admin/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: API_TAGS.Task, id },
        { type: API_TAGS.Task, id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetAdminTaskEventsQuery,
  useGetAdminTasksQuery,
  useCreateAdminTaskMutation,
  useUpdateAdminTaskMutation,
  useDeleteAdminTaskMutation,
} = tasksApi;
