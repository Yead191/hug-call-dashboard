import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "./baseApi";
import { authApi } from "./authApi";
import { normalizeApiError } from "./apiError";
import authReducer, { logout, setTokens } from "@/features/auth/slice/authSlice";
import { APP_CONFIG } from "@/config/app.config";
import { UserProfileDto, isDashboardAllowedRole, mapProfileDtoToUser } from "@/types/auth.types";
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

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("Enterprise Auth API Integration", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    authStorage.clear();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
    authStorage.clear();
  });

  it("maps backend UserProfileDto faithfully without fabricating asset URLs for relative profile paths", () => {
    const dto: UserProfileDto = {
      _id: "665f1c2e8b3a4d0012ab34cd",
      name: "Sabbir Admin",
      role: "SUB_ADMIN",
      email: "subadmin@example.com",
      contact: "01700000000",
      profile: "/image.png",
      verified: true,
      gender: "MALE",
      host: false,
      hostLive: false,
      isBanned: false,
      createdAt: "2026-10-22T08:00:00.000Z",
    };

    const user = mapProfileDtoToUser(dto);
    expect(user.id).toBe("665f1c2e8b3a4d0012ab34cd");
    expect(user.fullName).toBe("Sabbir Admin");
    expect(user.role).toBe("SUB_ADMIN");
    expect(user.emailVerified).toBe(true);
    expect(user.status).toBe("ACTIVE");
    expect(user.profilePath).toBe("/image.png");
    expect(user.profile).toBeUndefined();

    expect(isDashboardAllowedRole("SUPER_ADMIN")).toBe(true);
    expect(isDashboardAllowedRole("SUB_ADMIN")).toBe(true);
    expect(isDashboardAllowedRole("AGENCY")).toBe(true);
    expect(isDashboardAllowedRole("USER")).toBe(false);
    expect(isDashboardAllowedRole("HOST")).toBe(false);
  });

  it("preserves exact backend error structure in normalizeApiError", () => {
    const normalized = normalizeApiError({
      status: 401,
      data: {
        success: false,
        message: "Refresh token is required!",
        errorType: "API_ERROR",
        errorMessages: [{ path: "token", message: "Refresh token is required!" }],
      },
    });

    expect(normalized.status).toBe(401);
    expect(normalized.message).toBe("Refresh token is required!");
    expect(normalized.errorType).toBe("API_ERROR");
    expect(normalized.fieldErrors?.token).toEqual(["Refresh token is required!"]);
  });

  it("does not refresh or log out after a page-permission 403", async () => {
    const calls: string[] = [];
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      calls.push(new URL(request.url).pathname);
      return jsonResponse({
        success: false,
        message: "You don't have access to this page",
        errorType: "PERMISSION_DENIED",
      }, 403);
    }) as typeof fetch;

    const store = createTestStore();
    store.dispatch(setTokens({ accessToken: "access", refreshToken: "refresh" }));

    await store.dispatch(
      authApi.endpoints.getProfile.initiate(undefined, { subscribe: false })
    );

    expect(calls).toEqual(["/api/v1/user/profile"]);
    expect(store.getState().auth.accessToken).toBe("access");
    expect(store.getState().auth.refreshToken).toBe("refresh");
  });

  it("calls /auth/admin-login without Bearer header and /user/profile with Bearer accessToken", async () => {
    const calls: Array<{
      url: string;
      method: string;
      authHeader: string | null;
      body: string | null;
    }> = [];

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const req = input instanceof Request ? input : new Request(input, init);
      const bodyText = req.method === "GET" ? null : await req.clone().text();
      calls.push({
        url: req.url,
        method: req.method,
        authHeader: req.headers.get("Authorization"),
        body: bodyText,
      });

      if (req.url.endsWith("/auth/admin-login")) {
        return jsonResponse({
          success: true,
          message: "Admin logged in successfully",
          data: {
            accessToken: "acc-123",
            refreshToken: "ref-456",
            role: "SUPER_ADMIN",
          },
        });
      }

      if (req.url.endsWith("/user/profile")) {
        return jsonResponse({
          success: true,
          message: "Profile data retrieved successfully",
          data: {
            _id: "adm-1",
            name: "Admin User",
            role: "SUPER_ADMIN",
            email: "admin@example.com",
            verified: true,
            host: false,
            hostLive: false,
            isBanned: false,
            createdAt: "2026-10-22T08:00:00.000Z",
          },
        });
      }

      return jsonResponse({ success: false, message: "Not found" }, 404);
    }) as typeof fetch;

    const store = createTestStore();

    const loginRes = await store
      .dispatch(
        authApi.endpoints.login.initiate({
          email: "admin@example.com",
          password: "AdminPassword123!",
        })
      )
      .unwrap();

    expect(loginRes.data.accessToken).toBe("acc-123");
    store.dispatch(
      setTokens({
        accessToken: loginRes.data.accessToken,
        refreshToken: loginRes.data.refreshToken,
        rememberMe: true,
      })
    );

    const profileRes = await store.dispatch(authApi.endpoints.getProfile.initiate()).unwrap();

    expect(profileRes.data.email).toBe("admin@example.com");

    expect(calls[0].url).toBe(`${APP_CONFIG.apiUrl}/auth/admin-login`);
    expect(calls[0].method).toBe("POST");
    expect(calls[0].authHeader).toBeNull();

    expect(calls[1].url).toBe(`${APP_CONFIG.apiUrl}/user/profile`);
    expect(calls[1].method).toBe("GET");
    expect(calls[1].authHeader).toBe("Bearer acc-123");
    expect(calls[1].body).toBeNull();
  });

  it("refreshes expired token once via single-flight mutex, replaces tokens, and retries profile request", async () => {
    let profileAttempts = 0;
    let refreshAttempts = 0;

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const req = input instanceof Request ? input : new Request(input, init);

      if (req.url.endsWith("/user/profile")) {
        profileAttempts += 1;
        const authHeader = req.headers.get("Authorization");
        if (authHeader === "Bearer expired-access") {
          return jsonResponse({ success: false, message: "jwt expired" }, 401);
        }
        expect(authHeader).toBe("Bearer fresh-access");
        return jsonResponse({
          success: true,
          message: "Profile data retrieved successfully",
          data: {
            _id: "adm-1",
            name: "Admin User",
            role: "SUPER_ADMIN",
            email: "admin@example.com",
            verified: true,
            host: false,
            hostLive: false,
            isBanned: false,
            createdAt: "2026-10-22T08:00:00.000Z",
          },
        });
      }

      if (req.url.endsWith("/auth/refresh-token")) {
        refreshAttempts += 1;
        const body = (await req.clone().json()) as { token?: string };
        expect(body.token).toBe("old-refresh");
        return jsonResponse({
          success: true,
          message: "Generate Access Token successfully",
          data: {
            accessToken: "fresh-access",
            refreshToken: "fresh-refresh",
            role: "SUPER_ADMIN",
          },
        });
      }

      return jsonResponse({ success: false, message: "Not found" }, 404);
    }) as typeof fetch;

    const store = createTestStore();
    store.dispatch(
      setTokens({
        accessToken: "expired-access",
        refreshToken: "old-refresh",
        rememberMe: true,
      })
    );

    const res = await store
      .dispatch(authApi.endpoints.getProfile.initiate(undefined, { forceRefetch: true }))
      .unwrap();

    expect(res.data._id).toBe("adm-1");
    expect(refreshAttempts).toBe(1);
    expect(profileAttempts).toBe(2);
    expect(store.getState().auth.accessToken).toBe("fresh-access");
    expect(store.getState().auth.refreshToken).toBe("fresh-refresh");
  });

  it("coalesces concurrent 401 failures into a single refresh-token call", async () => {
    let refreshAttempts = 0;

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const req = input instanceof Request ? input : new Request(input, init);
      if (req.url.endsWith("/user/profile")) {
        const authHeader = req.headers.get("Authorization");
        if (authHeader === "Bearer expired-access") {
          return jsonResponse({ success: false, message: "jwt expired" }, 401);
        }
        return jsonResponse({
          success: true,
          message: "Profile data retrieved successfully",
          data: {
            _id: "adm-2",
            name: "Concurrent Sub Admin",
            role: "SUB_ADMIN",
            email: "subadmin@example.com",
            verified: true,
            host: false,
            hostLive: false,
            isBanned: false,
            createdAt: "2026-10-22T08:00:00.000Z",
          },
        });
      }

      if (req.url.endsWith("/auth/refresh-token")) {
        refreshAttempts += 1;
        await new Promise((r) => setTimeout(r, 15));
        return jsonResponse({
          success: true,
          message: "Generate Access Token successfully",
          data: {
            accessToken: "fresh-concurrent-access",
            refreshToken: "fresh-concurrent-refresh",
            role: "SUB_ADMIN",
          },
        });
      }

      return jsonResponse({ success: false, message: "Not found" }, 404);
    }) as typeof fetch;

    const store = createTestStore();
    store.dispatch(
      setTokens({
        accessToken: "expired-access",
        refreshToken: "old-refresh",
        rememberMe: true,
      })
    );

    const [p1, p2] = await Promise.all([
      store
        .dispatch(authApi.endpoints.getProfile.initiate(undefined, { forceRefetch: true }))
        .unwrap(),
      store
        .dispatch(authApi.endpoints.getProfile.initiate(undefined, { forceRefetch: true }))
        .unwrap(),
    ]);

    expect(refreshAttempts).toBe(1);
    expect(p1.data._id).toBe("adm-2");
    expect(p2.data._id).toBe("adm-2");
  });

  it("logs out cleanly without infinite loops when refresh token fails", async () => {
    let refreshAttempts = 0;

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const req = input instanceof Request ? input : new Request(input, init);

      if (req.url.endsWith("/user/profile")) {
        return jsonResponse({ success: false, message: "Unauthorized" }, 401);
      }

      if (req.url.endsWith("/auth/refresh-token")) {
        refreshAttempts += 1;
        return jsonResponse(
          {
            success: false,
            message: "Refresh token is required!",
            errorType: "API_ERROR",
            errorMessages: [{ path: "", message: "Refresh token is required!" }],
          },
          401
        );
      }

      return jsonResponse({ success: false, message: "Not found" }, 404);
    }) as typeof fetch;

    const store = createTestStore();
    store.dispatch(
      setTokens({
        accessToken: "expired-access",
        refreshToken: "bad-refresh",
        rememberMe: false,
      })
    );

    const action = await store.dispatch(
      authApi.endpoints.getProfile.initiate(undefined, { forceRefetch: true })
    );

    expect(refreshAttempts).toBe(1);
    expect(action.isError).toBe(true);
    expect(normalizeApiError(action.error).message).toBe("Refresh token is required!");
    expect(store.getState().auth.accessToken).toBeNull();
    expect(store.getState().auth.refreshToken).toBeNull();
    expect(store.getState().auth.isAuthenticated).toBe(false);

    store.dispatch(logout());
  });
});
