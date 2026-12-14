import { configureStore } from "@reduxjs/toolkit";
import { afterEach, describe, expect, it, vi } from "vitest";
import { authStorage } from "@/services/auth/auth-storage";
import { baseApi } from "./baseApi";
import { agencyRegistrationApi } from "./agencyRegistrationApi";

function createTestStore() {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      auth: () => ({ accessToken: "must-not-be-sent" }),
    },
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

describe("Public agency registration API", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
    authStorage.clear();
  });

  it("submits multipart registration and OTP requests without an Authorization header", async () => {
    authStorage.clear();
    const requests: Array<{
      url: string;
      method: string;
      authorization: string | null;
      contentType: string | null;
      body: FormData | Record<string, unknown>;
    }> = [];
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      const url = new URL(request.url);
      const body = request.headers.get("Content-Type")?.startsWith("multipart/form-data")
        ? await request.clone().formData()
        : JSON.parse(await request.clone().text());
      requests.push({
        url: url.pathname,
        method: request.method,
        authorization: request.headers.get("Authorization"),
        contentType: request.headers.get("Content-Type"),
        body,
      });

      if (url.pathname.endsWith("/agency/register")) {
        return jsonResponse({
          success: true,
          data: {
            agencyId: "6650a1b2c3d4e5f601234501",
            email: "owner@example.com",
            status: "PENDING",
            emailVerified: false,
          },
        }, 201);
      }
      if (url.pathname.endsWith("/verify-email")) {
        return jsonResponse({
          success: true,
          data: {
            agencyId: "6650a1b2c3d4e5f601234501",
            name: "Hug Agency",
            status: "PENDING",
            emailVerified: true,
          },
        });
      }
      return jsonResponse({ success: true, data: { email: "owner@example.com" } });
    }) as typeof fetch;

    const store = createTestStore();
    const formData = new FormData();
    formData.append("ownerName", "Agency Owner");
    formData.append("email", "owner@example.com");
    formData.append("contact", "+8801700000000");
    formData.append("name", "Hug Agency");
    formData.append("nidNumber", "1234567890123");
    formData.append("nidFront", "front-document");
    formData.append("nidBack", "back-document");

    await store.dispatch(agencyRegistrationApi.endpoints.registerAgency.initiate(formData)).unwrap();
    await store
      .dispatch(
        agencyRegistrationApi.endpoints.verifyAgencyRegistrationEmail.initiate({
          email: "owner@example.com",
          oneTimeCode: "1234",
        })
      )
      .unwrap();
    await store
      .dispatch(
        agencyRegistrationApi.endpoints.resendAgencyRegistrationOtp.initiate({
          email: "owner@example.com",
        })
      )
      .unwrap();

    expect(requests.map(({ url, method }) => [url, method])).toEqual([
      ["/api/v1/agency/register", "POST"],
      ["/api/v1/agency/register/verify-email", "POST"],
      ["/api/v1/agency/register/resend-otp", "POST"],
    ]);
    expect(requests.every((request) => request.authorization === null)).toBe(true);
    expect(requests[0].contentType).toMatch(/^multipart\/form-data; boundary=/);
    expect((requests[0].body as FormData).get("nidFront")).toBe("front-document");
    expect((requests[0].body as FormData).get("nidBack")).toBe("back-document");
    expect(requests[1].body).toEqual({ email: "owner@example.com", oneTimeCode: "1234" });
    expect(requests[2].body).toEqual({ email: "owner@example.com" });
  });
});
