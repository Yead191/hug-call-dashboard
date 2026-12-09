import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "./baseApi";
import { hostVerificationApi } from "./hostVerificationApi";
import authReducer, { setTokens } from "@/features/auth/slice/authSlice";
import { authStorage } from "@/services/auth/auth-storage";

function createTestStore() {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      auth: authReducer,
    },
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

describe("Host verification API integration", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    authStorage.clear();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
    authStorage.clear();
  });

  it("requests a status-filtered, searchable host application page", async () => {
    let requestUrl: URL | undefined;
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      requestUrl = new URL(request.url);
      return jsonResponse({
        success: true,
        message: "Host verification requests retrieved successfully",
        pagination: { page: 1, limit: 20, total: 0, totalPage: 1 },
        data: [],
      });
    }) as typeof fetch;

    const store = createTestStore();
    store.dispatch(setTokens({ accessToken: "test-access", refreshToken: "test-refresh" }));
    const request = store.dispatch(
      hostVerificationApi.endpoints.getHostApplications.initiate({
        status: "pending",
        searchTerm: "sabb",
        page: 1,
        limit: 20,
      })
    );
    await request.unwrap();
    request.unsubscribe();

    expect(requestUrl?.pathname).toBe("/api/v1/user/host-verify");
    expect(requestUrl?.searchParams.get("status")).toBe("pending");
    expect(requestUrl?.searchParams.get("searchTerm")).toBe("sabb");
    expect(requestUrl?.searchParams.get("page")).toBe("1");
    expect(requestUrl?.searchParams.get("limit")).toBe("20");
  });

  it("sends the documented review and delete requests", async () => {
    const calls: Array<{ pathname: string; method: string; body: unknown }> = [];
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      calls.push({
        pathname: new URL(request.url).pathname,
        method: request.method,
        body: request.method === "PATCH" ? await request.clone().json() : null,
      });
      return jsonResponse({
        success: true,
        message: "ok",
        data:
          request.method === "DELETE"
            ? { _id: "user-1", deleted: true }
            : { _id: "user-1", hostStatus: "approved" },
      });
    }) as typeof fetch;

    const store = createTestStore();
    store.dispatch(setTokens({ accessToken: "test-access", refreshToken: "test-refresh" }));

    await store
      .dispatch(
        hostVerificationApi.endpoints.reviewHostApplication.initiate({
          userId: "user/1",
          hostStatus: "approved",
        })
      )
      .unwrap();
    await store
      .dispatch(hostVerificationApi.endpoints.deleteHostApplication.initiate("user-2"))
      .unwrap();

    expect(calls).toEqual([
      {
        pathname: "/api/v1/user/host-verify/user%2F1",
        method: "PATCH",
        body: { hostStatus: "approved" },
      },
      {
        pathname: "/api/v1/user/host-verify/user-2",
        method: "DELETE",
        body: null,
      },
    ]);
  });
});
