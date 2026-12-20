import { configureStore } from "@reduxjs/toolkit";
import { afterEach, describe, expect, it, vi } from "vitest";
import { baseApi } from "./baseApi";
import { hostsApi } from "./hostsApi";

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

describe("Hosts dashboard API", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("adapts the paginated envelope and sends supported backend filters", async () => {
    let requestUrl = "";
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      requestUrl = request.url;
      return jsonResponse({
        success: true,
        data: [{ _id: "host-1", name: "Host", hostLevel: 2 }],
        pagination: { page: 2, limit: 20, total: 25, totalPage: 2 },
      });
    }) as typeof fetch;

    const store = createTestStore();
    const result = await store.dispatch(hostsApi.endpoints.getHosts.initiate({
      page: 2,
      limit: 20,
      searchTerm: "host",
      status: "suspended",
      liveNow: true,
      sortBy: "name",
      sortOrder: "asc",
    })).unwrap();

    const url = new URL(requestUrl);
    expect(result.data).toHaveLength(1);
    expect(result.pagination).toEqual({ page: 2, limit: 20, total: 25, totalPage: 2 });
    expect(url.searchParams.get("searchTerm")).toBe("host");
    expect(url.searchParams.get("status")).toBe("suspended");
    expect(url.searchParams.get("liveNow")).toBe("true");
    expect(url.searchParams.get("sortBy")).toBe("name");
  });

  it("posts only the reason and duration to the selected moderation action", async () => {
    let request: Request | undefined;
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      request = input instanceof Request ? input : new Request(input, init);
      return jsonResponse({ success: true, data: { userId: "host-1", isBanned: true } });
    }) as typeof fetch;

    const store = createTestStore();
    await store.dispatch(hostsApi.endpoints.moderateHost.initiate({
      id: "host-1",
      action: "suspend",
      reason: "Policy violation",
      durationDays: 3,
    })).unwrap();

    expect(request?.url).toContain("/dashboard/hosts/host-1/suspend");
    expect(request?.method).toBe("POST");
    expect(await request?.json()).toEqual({ reason: "Policy violation", durationDays: 3 });
  });
});
