import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "@/api/baseApi";
import authReducer, { setTokens } from "@/features/auth/slice/authSlice";
import { authStorage } from "@/services/auth/auth-storage";
import { liveStreamsDashboardApi } from "./liveStreamsDashboardApi";

function createStore() {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      auth: authReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false }).concat(baseApi.middleware),
  });
}

function response(data: unknown, extra: Record<string, unknown> = {}) {
  return new Response(JSON.stringify({ success: true, data, ...extra }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

describe("dashboard live-stream API", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => authStorage.clear());
  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
    authStorage.clear();
  });

  it("requests paginated lives using dashboard filters", async () => {
    let requestUrl: URL | undefined;
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      requestUrl = new URL(request.url);
      return response([], { pagination: { page: 2, limit: 10, total: 0, totalPage: 1 } });
    }) as typeof fetch;
    const store = createStore();
    store.dispatch(setTokens({ accessToken: "test-access", refreshToken: "test-refresh" }));

    await store
      .dispatch(
        liveStreamsDashboardApi.endpoints.getDashboardLives.initiate({
          status: "LIVE",
          searchTerm: "music",
          hostId: "host-9",
          from: "2026-12-01",
          to: "2026-12-20",
          page: 2,
          limit: 10,
        })
      )
      .unwrap();

    expect(requestUrl?.pathname).toBe("/api/v1/dashboard/lives");
    expect(Object.fromEntries(requestUrl?.searchParams || [])).toEqual({
      status: "LIVE",
      searchTerm: "music",
      hostId: "host-9",
      from: "2026-12-01",
      to: "2026-12-20",
      page: "2",
      limit: "10",
    });
  });

  it("uses the dashboard stats, detail, and gifts endpoints", async () => {
    const requestPaths: string[] = [];
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      requestPaths.push(new URL(request.url).pathname);
      return response([]);
    }) as typeof fetch;
    const store = createStore();
    store.dispatch(setTokens({ accessToken: "test-access", refreshToken: "test-refresh" }));

    await store
      .dispatch(liveStreamsDashboardApi.endpoints.getDashboardLiveStats.initiate())
      .unwrap();
    await store
      .dispatch(liveStreamsDashboardApi.endpoints.getDashboardLive.initiate("live/7"))
      .unwrap();
    await store
      .dispatch(liveStreamsDashboardApi.endpoints.getDashboardLiveGifts.initiate("live/7"))
      .unwrap();

    expect(requestPaths).toEqual([
      "/api/v1/dashboard/lives/stats",
      "/api/v1/dashboard/lives/live%2F7",
      "/api/v1/dashboard/lives/live%2F7/gifts",
    ]);
  });

  it("loads stream comments and sends the optional end reason", async () => {
    const calls: Array<{ pathname: string; search: string; method: string; body: unknown }> = [];
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      calls.push({
        pathname: new URL(request.url).pathname,
        search: new URL(request.url).search,
        method: request.method,
        body: request.method === "POST" ? await request.clone().json() : null,
      });
      return response([]);
    }) as typeof fetch;
    const store = createStore();
    store.dispatch(setTokens({ accessToken: "test-access", refreshToken: "test-refresh" }));

    await store
      .dispatch(
        liveStreamsDashboardApi.endpoints.getDashboardLiveComments.initiate({
          liveId: "live/7",
          moderationStatus: "HIDDEN",
        })
      )
      .unwrap();
    await store
      .dispatch(
        liveStreamsDashboardApi.endpoints.endDashboardLive.initiate({
          liveId: "live/7",
          reason: "  Copyright music  ",
        })
      )
      .unwrap();

    expect(calls).toEqual([
      {
        pathname: "/api/v1/dashboard/lives/live%2F7/comments",
        search: "?moderationStatus=HIDDEN",
        method: "GET",
        body: null,
      },
      {
        pathname: "/api/v1/dashboard/lives/live%2F7/end",
        search: "",
        method: "POST",
        body: { reason: "Copyright music" },
      },
      {
        pathname: "/api/v1/dashboard/lives/live%2F7/comments",
        search: "?moderationStatus=HIDDEN",
        method: "GET",
        body: null,
      },
    ]);
  });
});
