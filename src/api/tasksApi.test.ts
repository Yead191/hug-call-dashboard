import { configureStore } from "@reduxjs/toolkit";
import { afterEach, describe, expect, it, vi } from "vitest";
import { baseApi } from "./baseApi";
import { tasksApi } from "./tasksApi";

function createTestStore() {
  return configureStore({
    reducer: { [baseApi.reducerPath]: baseApi.reducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false }).concat(baseApi.middleware),
  });
}

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

describe("Admin tasks API", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("uses the documented event, list, create, patch, and delete contracts", async () => {
    const calls: Array<{ path: string; method: string; body: string }> = [];
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      calls.push({
        path: new URL(request.url).pathname,
        method: request.method,
        body: await request.clone().text(),
      });
      if (request.method === "DELETE") return jsonResponse({ success: true, data: { _id: "task-1" } });
      if (request.method === "POST") return jsonResponse({ success: true, data: { _id: "task-1" } });
      if (request.method === "PATCH") return jsonResponse({ success: true, data: { _id: "task-1" } });
      if (request.url.endsWith("/events")) return jsonResponse([{ event: "FOLLOW" }]);
      return jsonResponse({ success: true, data: [{ _id: "task-1" }] });
    }) as typeof fetch;

    const store = createTestStore();
    const eventsRequest = store.dispatch(tasksApi.endpoints.getAdminTaskEvents.initiate(undefined, { subscribe: false }));
    await eventsRequest.unwrap();
    eventsRequest.unsubscribe();
    const listRequest = store.dispatch(tasksApi.endpoints.getAdminTasks.initiate(undefined, { subscribe: false }));
    await listRequest.unwrap();
    listRequest.unsubscribe();
    await store.dispatch(tasksApi.endpoints.createAdminTask.initiate({
      type: "DAILY",
      title: "Follow users",
      event: "FOLLOW",
      target: 5,
      rewardAmount: 100,
      isActive: true,
      order: 2,
    })).unwrap();
    await store.dispatch(tasksApi.endpoints.updateAdminTask.initiate({
      id: "task-1",
      changes: { rewardAmount: 150 },
    })).unwrap();
    await store.dispatch(tasksApi.endpoints.deleteAdminTask.initiate("task-1")).unwrap();

    expect(calls.map(({ path, method, body }) => ({ path, method, body }))).toEqual([
      { path: "/api/v1/tasks/admin/events", method: "GET", body: "" },
      { path: "/api/v1/tasks/admin", method: "GET", body: "" },
      {
        path: "/api/v1/tasks/admin",
        method: "POST",
        body: JSON.stringify({
          type: "DAILY",
          title: "Follow users",
          event: "FOLLOW",
          target: 5,
          rewardAmount: 100,
          isActive: true,
          order: 2,
        }),
      },
      {
        path: "/api/v1/tasks/admin/task-1",
        method: "PATCH",
        body: JSON.stringify({ rewardAmount: 150 }),
      },
      { path: "/api/v1/tasks/admin/task-1", method: "DELETE", body: "" },
    ]);
  });
});
