import { configureStore } from "@reduxjs/toolkit";
import { afterEach, describe, expect, it, vi } from "vitest";
import { baseApi } from "./baseApi";
import { gamesApi } from "./gamesApi";

function createTestStore() {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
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

describe("Games API bet requests", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("omits invalid source IDs and sends only the supported bet fields", async () => {
    const requestBodies: unknown[] = [];
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      requestBodies.push(JSON.parse(await request.clone().text()));
      return jsonResponse({ success: true, data: { balance: 90 } });
    }) as typeof fetch;

    const store = createTestStore();
    const request = {
      gameType: "CAR_RACING",
      roundId: "round-1",
      option: "car-1",
      amount: 10,
      idempotencyKey: "bet-key",
      source: { type: "OTHER" as const, id: "WEBVIEW" },
      unrelatedField: "must-not-be-sent",
    };

    await store.dispatch(gamesApi.endpoints.placePlayerGameBet.initiate(request)).unwrap();

    expect(requestBodies).toEqual([
      {
        roundId: "round-1",
        option: "car-1",
        amount: 10,
        idempotencyKey: "bet-key",
        source: { type: "OTHER" },
      },
    ]);
  });

  it("preserves valid Mongo ObjectIds and omits an absent option", async () => {
    const requestBodies: unknown[] = [];
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      requestBodies.push(JSON.parse(await request.clone().text()));
      return jsonResponse({ success: true, data: { balance: 90 } });
    }) as typeof fetch;

    const store = createTestStore();
    await store
      .dispatch(
        gamesApi.endpoints.placePlayerGameBet.initiate({
          gameType: "CAR_RACING",
          roundId: "round-2",
          amount: 10,
          idempotencyKey: "bet-key-2",
          source: { type: "PARTY_ROOM", id: "0123456789abcdef01234567" },
        }),
      )
      .unwrap();

    expect(requestBodies).toEqual([
      {
        roundId: "round-2",
        amount: 10,
        idempotencyKey: "bet-key-2",
        source: { type: "PARTY_ROOM", id: "0123456789abcdef01234567" },
      },
    ]);
  });

  it("calls the Car Racing live, results, vehicle and schedule endpoints", async () => {
    const urls: string[] = [];
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      urls.push(`${request.method} ${new URL(request.url).pathname}${new URL(request.url).search}`);
      return jsonResponse({ success: true, data: {} });
    }) as typeof fetch;

    const store = createTestStore();
    await store.dispatch(gamesApi.endpoints.getAdminCarRacingLive.initiate()).unwrap();
    await store.dispatch(gamesApi.endpoints.getPlayerGameResults.initiate({ gameType: "CAR_RACING", limit: 5 })).unwrap();
    await store.dispatch(gamesApi.endpoints.getAdminCarRacingSchedules.initiate()).unwrap();
    await store.dispatch(gamesApi.endpoints.updateAdminCarRacingVehicle.initiate({ key: "BIKE", patch: { multiplier: 3.5 } })).unwrap();

    expect(urls).toEqual([
      "GET /api/v1/games/admin/CAR_RACING/live",
      "GET /api/v1/games/CAR_RACING/results?limit=5",
      "GET /api/v1/games/admin/CAR_RACING/schedules",
      "PATCH /api/v1/games/admin/CAR_RACING/vehicles/BIKE",
    ]);
  });
});
