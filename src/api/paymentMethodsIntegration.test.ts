import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import authReducer, { setTokens } from "@/features/auth/slice/authSlice";
import { authStorage } from "@/services/auth/auth-storage";
import { baseApi } from "./baseApi";
import { paymentMethodsApi } from "./paymentMethodsApi";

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

function jsonResponse(data: unknown): Response {
  return new Response(JSON.stringify({ success: true, message: "ok", data }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

describe("Payment methods API integration", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    authStorage.clear();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
    authStorage.clear();
  });

  it("uses the documented list, create, update and delete contracts", async () => {
    const calls: Array<{
      path: string;
      method: string;
      isActive: string | null;
      body: unknown;
    }> = [];
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      const url = new URL(request.url);
      calls.push({
        path: url.pathname,
        method: request.method,
        isActive: url.searchParams.get("isActive"),
        body:
          request.method === "GET" || request.method === "DELETE"
            ? null
            : await request.clone().json(),
      });
      return request.method === "GET"
        ? jsonResponse([
            {
              _id: "method-1",
              name: "bkash",
              label: "bKash Personal",
              phoneNumber: "01712345678",
              isActive: true,
            },
          ])
        : jsonResponse({});
    }) as typeof fetch;

    const store = createTestStore();
    store.dispatch(setTokens({ accessToken: "test-access", refreshToken: "test-refresh" }));

    const list = store.dispatch(
      paymentMethodsApi.endpoints.getPaymentMethods.initiate({ isActive: "all" })
    );
    await list.unwrap();
    list.unsubscribe();

    await store
      .dispatch(
        paymentMethodsApi.endpoints.createPaymentMethod.initiate({
          name: "bkash",
          label: "bKash Personal",
          phoneNumber: "01712345678",
          isActive: true,
        })
      )
      .unwrap();
    await store
      .dispatch(
        paymentMethodsApi.endpoints.updatePaymentMethod.initiate({
          id: "method-1",
          changes: { phoneNumber: "+8801712345678", isActive: false },
        })
      )
      .unwrap();
    await store
      .dispatch(paymentMethodsApi.endpoints.deletePaymentMethod.initiate("method-1"))
      .unwrap();

    expect(calls).toEqual([
      {
        path: "/api/v1/payment-method",
        method: "GET",
        isActive: "all",
        body: null,
      },
      {
        path: "/api/v1/payment-method",
        method: "POST",
        isActive: null,
        body: {
          name: "bkash",
          label: "bKash Personal",
          phoneNumber: "01712345678",
          isActive: true,
        },
      },
      {
        path: "/api/v1/payment-method/method-1",
        method: "PATCH",
        isActive: null,
        body: { phoneNumber: "+8801712345678", isActive: false },
      },
      {
        path: "/api/v1/payment-method/method-1",
        method: "DELETE",
        isActive: null,
        body: null,
      },
    ]);
  });
});
