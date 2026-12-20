import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "./baseApi";
import { reportsApi } from "./reportsApi";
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

describe("Reports dashboard API", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => authStorage.clear());
  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
    authStorage.clear();
  });

  it("requests real reports with backend filters and paginated response", async () => {
    let request: Request | undefined;
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      request = input instanceof Request ? input : new Request(input, init);
      return jsonResponse({
        success: true,
        pagination: { page: 2, limit: 20, total: 25, totalPage: 2 },
        data: [{ reportId: "r1", status: "PENDING", targetType: "USER", reason: "ABUSE" }],
      });
    }) as typeof fetch;

    const store = createTestStore();
    store.dispatch(setTokens({ accessToken: "report-token", refreshToken: "refresh-token" }));
    const result = await store
      .dispatch(
        reportsApi.endpoints.getReports.initiate({
          status: "ALL",
          targetType: "USER",
          reason: "ABUSE",
          searchTerm: "alice",
          reportedUserId: "reported-1",
          reporterId: "reporter-2",
          liveId: "live-3",
          from: "2026-12-01",
          to: "2026-12-20",
          page: 2,
          limit: 20,
        })
      )
      .unwrap();

    const url = new URL(request!.url);
    expect(url.pathname).toBe("/api/v1/dashboard/reports");
    expect(url.searchParams.get("status")).toBe("all");
    expect(url.searchParams.get("targetType")).toBe("USER");
    expect(url.searchParams.get("reason")).toBe("ABUSE");
    expect(url.searchParams.get("searchTerm")).toBe("alice");
    expect(url.searchParams.get("reportedUserId")).toBe("reported-1");
    expect(url.searchParams.get("reporterId")).toBe("reporter-2");
    expect(url.searchParams.get("liveId")).toBe("live-3");
    expect(url.searchParams.get("from")).toBe("2026-12-01");
    expect(url.searchParams.get("to")).toBe("2026-12-20");
    expect(url.searchParams.get("page")).toBe("2");
    expect(request!.headers.get("Authorization")).toBe("Bearer report-token");
    expect(result.pagination.totalPage).toBe(2);
    expect(result.data[0].reportId).toBe("r1");
  });

  it("loads details and sends documented resolve and dismiss PATCH bodies", async () => {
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
        data: {
          reportId: "report/1",
          status: "PENDING",
          targetType: "USER",
          reason: "ABUSE",
          ...(request.method === "PATCH" ? { relatedClosed: 2 } : {}),
          allowedActions: ["WARNED", "SUSPENDED", "BANNED"],
          sameTargetPending: 2,
          reporter: { _id: "reporter-1", name: "Reporter" },
          reportedUser: { _id: "user-1", name: "Reported" },
        },
      });
    }) as typeof fetch;

    const store = createTestStore();
    await store.dispatch(reportsApi.endpoints.getReport.initiate("report/1")).unwrap();
    const resolved = await store
      .dispatch(
        reportsApi.endpoints.resolveReport.initiate({
          id: "report/1",
          body: {
            action: "SUSPENDED",
            durationDays: 3,
            note: "Abusive conduct",
            applyToSameTarget: true,
          },
        })
      )
      .unwrap();
    const dismissed = await store
      .dispatch(
        reportsApi.endpoints.dismissReport.initiate({
          id: "report/1",
          body: { note: "No evidence", applyToSameTarget: false },
        })
      )
      .unwrap();

    expect(resolved.data.relatedClosed).toBe(2);
    expect(dismissed.data.relatedClosed).toBe(2);
    expect(calls[0]).toEqual({
      pathname: "/api/v1/dashboard/reports/report%2F1",
      method: "GET",
      body: null,
    });
    expect(calls.filter(({ method }) => method === "PATCH")).toEqual([
      {
        pathname: "/api/v1/dashboard/reports/report%2F1/resolve",
        method: "PATCH",
        body: {
          action: "SUSPENDED",
          durationDays: 3,
          note: "Abusive conduct",
          applyToSameTarget: true,
        },
      },
      {
        pathname: "/api/v1/dashboard/reports/report%2F1/dismiss",
        method: "PATCH",
        body: { note: "No evidence", applyToSameTarget: false },
      },
    ]);
  });
});
