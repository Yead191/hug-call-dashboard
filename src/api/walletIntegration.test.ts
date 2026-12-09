import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "./baseApi";
import { buyRequestsApi } from "./buyRequestsApi";
import { withdrawalsApi } from "./withdrawalsApi";
import { usersApi } from "./usersApi";
import { walletApi } from "./walletApi";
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

function jsonResponse(data: unknown): Response {
  return new Response(JSON.stringify({ success: true, message: "ok", data }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

describe("Wallet API integration", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    authStorage.clear();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
    authStorage.clear();
  });

  it("sends wallet settings and super-admin credit mutations to their API contracts", async () => {
    const calls: Array<{
      path: string;
      method: string;
      authorization: string | null;
      body: unknown;
    }> = [];
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      const url = new URL(request.url);
      calls.push({
        path: url.pathname,
        method: request.method,
        authorization: request.headers.get("Authorization"),
        body: request.method === "GET" ? null : await request.clone().json(),
      });

      if (url.pathname.endsWith("/wallet/admin/credit")) {
        return jsonResponse({ balance: 1500 });
      }
      if (url.pathname.endsWith("/withdrawals/settings")) {
        return jsonResponse({ minCoins: 5000, methods: ["bkash", "nagad"] });
      }
      return jsonResponse({ commissionPercent: 25 });
    }) as typeof fetch;

    const store = createTestStore();
    store.dispatch(setTokens({ accessToken: "test-access", refreshToken: "test-refresh" }));

    await store
      .dispatch(walletApi.endpoints.updateWalletSettings.initiate({ commissionPercent: 25 }))
      .unwrap();
    await store
      .dispatch(walletApi.endpoints.updateWithdrawalMinimumSettings.initiate({ minCoins: 5000 }))
      .unwrap();
    await store
      .dispatch(
        walletApi.endpoints.updateWithdrawalMinimumSettings.initiate({
          methods: ["bkash", "nagad", "cellfin"],
        })
      )
      .unwrap();
    await store
      .dispatch(
        usersApi.endpoints.creditUserWallet.initiate({
          userId: "user-1",
          amount: 500,
          currency: "DIAMOND",
          note: "Support credit",
          idempotencyKey: "wallet-credit-test-key",
        })
      )
      .unwrap();

    expect(calls.map(({ path, method }) => [path, method])).toEqual([
      ["/api/v1/wallet/settings", "PATCH"],
      ["/api/v1/withdrawals/settings", "PATCH"],
      ["/api/v1/withdrawals/settings", "PATCH"],
      ["/api/v1/wallet/admin/credit", "POST"],
    ]);
    expect(calls[0].body).toEqual({ commissionPercent: 25 });
    expect(calls[1].body).toEqual({ minCoins: 5000 });
    expect(calls[2].body).toEqual({ methods: ["bkash", "nagad", "cellfin"] });
    expect(calls[3]).toMatchObject({
      authorization: "Bearer test-access",
      body: {
        userId: "user-1",
        amount: 500,
        currency: "DIAMOND",
        note: "Support credit",
        idempotencyKey: "wallet-credit-test-key",
      },
    });
  });

  it("uses the documented admin payment and withdrawal list/review routes", async () => {
    const calls: Array<{ url: URL; method: string; body: unknown }> = [];
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      calls.push({
        url: new URL(request.url),
        method: request.method,
        body: request.method === "GET" ? null : await request.clone().json(),
      });
      return request.method === "GET"
        ? new Response(
            JSON.stringify({
              success: true,
              data: [],
              pagination: { page: 1, limit: 20, total: 0, totalPage: 1 },
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        : jsonResponse({});
    }) as typeof fetch;

    const store = createTestStore();
    store.dispatch(setTokens({ accessToken: "test-access", refreshToken: "test-refresh" }));

    const payments = store.dispatch(
      buyRequestsApi.endpoints.getBuyRequests.initiate({
        paymentStatus: "pending",
        searchTerm: "BKX9",
        user: "user-1",
        paymentMethod: "method-1",
        page: 1,
        limit: 10,
      })
    );
    await payments.unwrap();
    payments.unsubscribe();
    await store
      .dispatch(
        buyRequestsApi.endpoints.approveBuyRequest.initiate({
          id: "payment-1",
          status: "success",
          note: "Verified",
        })
      )
      .unwrap();

    const withdrawals = store.dispatch(
      withdrawalsApi.endpoints.getWithdrawals.initiate({
        status: "pending",
        user: "user-1",
        page: 1,
        limit: 20,
      })
    );
    await withdrawals.unwrap();
    withdrawals.unsubscribe();
    await store
      .dispatch(
        withdrawalsApi.endpoints.reviewWithdrawal.initiate({
          id: "withdrawal-1",
          status: "approved",
          payoutTransactionId: "BKX123ABC",
          note: "Sent",
        })
      )
      .unwrap();

    expect(calls[0].url.pathname).toBe("/api/v1/payment/admin");
    expect(calls[0].url.searchParams.get("paymentStatus")).toBe("pending");
    expect(calls[0].url.searchParams.get("searchTerm")).toBe("BKX9");
    expect(calls[0].url.searchParams.get("user")).toBe("user-1");
    expect(calls[0].url.searchParams.get("paymentMethod")).toBe("method-1");
    expect(calls[0].url.searchParams.get("limit")).toBe("10");
    expect(calls[1]).toMatchObject({
      method: "PATCH",
      body: { status: "success", note: "Verified" },
    });
    expect(calls[1].url.pathname).toBe("/api/v1/payment/admin/payment-1/status");
    expect(calls[2].url.pathname).toBe("/api/v1/withdrawals/admin");
    expect(calls[2].url.searchParams.get("status")).toBe("pending");
    expect(calls[2].url.searchParams.get("user")).toBe("user-1");
    expect(calls[3]).toMatchObject({
      method: "PATCH",
      body: {
        status: "approved",
        payoutTransactionId: "BKX123ABC",
        note: "Sent",
      },
    });
    expect(calls[3].url.pathname).toBe("/api/v1/withdrawals/admin/withdrawal-1/status");
  });
});
