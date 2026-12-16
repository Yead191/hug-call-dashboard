import { configureStore } from "@reduxjs/toolkit";
import { afterEach, describe, expect, it, vi } from "vitest";
import { baseApi } from "./baseApi";
import { notificationsApi } from "./notificationsApi";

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

describe("Admin notifications API", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("uses the documented admin feed, read, and read-all endpoints", async () => {
    const calls: Array<{ url: URL; method: string; body: string }> = [];
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      calls.push({
        url: new URL(request.url),
        method: request.method,
        body: await request.clone().text(),
      });
      if (request.url.includes("/read-all")) {
        return jsonResponse({ success: true, data: { updated: 1 } });
      }
      if (request.url.endsWith("/read")) {
        return jsonResponse({ success: true, data: { _id: "notice-1", read: true } });
      }
      return jsonResponse({
        success: true,
        data: { notifications: [], unreadCount: 1 },
        pagination: { page: 1, limit: 10, total: 0, totalPage: 1 },
      });
    }) as typeof fetch;

    const store = createTestStore();
    const listRequest = store.dispatch(
      notificationsApi.endpoints.getAdminNotifications.initiate(
        { page: 1, limit: 10, read: false },
        { subscribe: false }
      )
    );
    await listRequest.unwrap();
    listRequest.unsubscribe();
    await store
      .dispatch(notificationsApi.endpoints.markAdminNotificationRead.initiate("notice-1"))
      .unwrap();
    await store
      .dispatch(notificationsApi.endpoints.markAllAdminNotificationsRead.initiate())
      .unwrap();

    expect(calls.map(({ url, method, body }) => ({
      path: url.pathname,
      method,
      body,
      page: url.searchParams.get("page"),
      limit: url.searchParams.get("limit"),
      read: url.searchParams.get("read"),
    }))).toEqual([
      {
        path: "/api/v1/notifications/admin",
        method: "GET",
        body: "",
        page: "1",
        limit: "10",
        read: "false",
      },
      {
        path: "/api/v1/notifications/admin/notice-1/read",
        method: "PATCH",
        body: "",
        page: null,
        limit: null,
        read: null,
      },
      {
        path: "/api/v1/notifications/admin/read-all",
        method: "PATCH",
        body: "",
        page: null,
        limit: null,
        read: null,
      },
    ]);
  });
});
