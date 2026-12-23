import { configureStore } from "@reduxjs/toolkit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseApi } from "./baseApi";
import { auditLogsApi } from "./auditLogsApi";
import authReducer, { setTokens } from "@/features/auth/slice/authSlice";
import { authStorage } from "@/services/auth/auth-storage";

function createTestStore() {
  return configureStore({
    reducer: { [baseApi.reducerPath]: baseApi.reducer, auth: authReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false }).concat(baseApi.middleware),
  });
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("Audit logs API", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => authStorage.clear());
  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
    authStorage.clear();
  });

  it("requests real audit logs with pagination and searchTerm", async () => {
    let request: Request | undefined;
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      request = input instanceof Request ? input : new Request(input, init);
      return jsonResponse({
        success: true,
        message: "Audit logs retrieved successfully",
        pagination: { page: 2, limit: 10, total: 5, totalPage: 1 },
        data: [
          {
            _id: "log-1",
            actorName: "Super Admin",
            actorRole: "SUPER_ADMIN",
            actionType: "UPDATE",
            message: "Game config updated. It applies from the next round",
            ip: "103.113.148.74",
            createdAt: "2026-12-23T12:19:35.661Z",
          },
        ],
      });
    }) as typeof fetch;

    const store = createTestStore();
    store.dispatch(setTokens({ accessToken: "audit-token", refreshToken: "refresh-token" }));
    const result = await store
      .dispatch(
        auditLogsApi.endpoints.getAuditLogs.initiate({
          page: 2,
          limit: 10,
          searchTerm: "Lucky",
        })
      )
      .unwrap();

    const url = new URL(request!.url);
    expect(url.pathname).toBe("/api/v1/admins/audit-logs");
    expect(url.searchParams.get("page")).toBe("2");
    expect(url.searchParams.get("limit")).toBe("10");
    expect(url.searchParams.get("searchTerm")).toBe("Lucky");
    expect(request!.headers.get("Authorization")).toBe("Bearer audit-token");
    expect(result.pagination.totalPage).toBe(1);
    expect(result.data[0].actionType).toBe("UPDATE");
  });
});
