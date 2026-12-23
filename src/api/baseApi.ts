import {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
  createApi,
  fetchBaseQuery,
} from "@reduxjs/toolkit/query/react";
import { APP_CONFIG } from "@/config/app.config";
import { logout, setTokens } from "@/features/auth/slice/authSlice";
import { authStorage } from "@/services/auth/auth-storage";
import { ApiResponse } from "./api.types";
import { AuthMode, AuthTokensPayload } from "@/types/auth.types";
import { ALL_API_TAGS, API_TAGS } from "./apiTags";
import { handleMockRequest } from "./mockDataStore";
import { getPublicGameAccessToken } from "@/services/auth/public-game-token";
import { toast } from "sonner";

export interface CustomQueryArgs {
  url: string;
  method?: string;
  body?: unknown;
  params?: unknown;
  headers?: HeadersInit;
}

interface AuthSliceSnapshot {
  auth?: {
    accessToken?: string | null;
    refreshToken?: string | null;
    authMode?: AuthMode | null;
  };
}

const PUBLIC_AUTH_PATHS = [
  "/auth/admin-login",
  "/auth/refresh-token",
  "/agency/register",
] as const;
const PUBLIC_ENDPOINTS = [
  "login",
  "refreshToken",
  "registerAgency",
  "verifyAgencyRegistrationEmail",
  "resendAgencyRegistrationOtp",
] as const;
const REAL_API_PATHS = [
  "/auth/admin-login",
  "/auth/refresh-token",
  "/user/profile",
  "/user",
  "/admins",
  "/agency",
  "/dashboard/overview",
  "/dashboard/hosts",
  "/dashboard/lives",
  "/dashboard/reports",
  "/dashboard/users",
  "/package",
  "/push-notifications",
  "/notifications/admin",
  "/tasks",
  "/gift-categories",
  "/gifts",
  "/payment-method",
  "/payment",
  "/withdrawals",
  "/wallet",
  "/dashboard/support",
  "/support",
  "/dashboard/party-rooms",
  "/games/",
] as const;

function normalizePath(url: string): string {
  const withoutBase = url.replace(/^\/api\/v1/, "");
  return withoutBase.startsWith("/") ? withoutBase : `/${withoutBase}`;
}

function isPublicAuthPath(path: string): boolean {
  return PUBLIC_AUTH_PATHS.some((publicPath) => path.startsWith(publicPath));
}

function isRealApiPath(path: string): boolean {
  return REAL_API_PATHS.some((realPath) => path.startsWith(realPath));
}

const rawFetchBaseQuery = fetchBaseQuery({
  baseUrl: APP_CONFIG.apiUrl,
  credentials: APP_CONFIG.authWithCredentials ? "include" : "same-origin",
  prepareHeaders: (headers, { getState, endpoint }) => {
    headers.set("Accept", "application/json");

    if (PUBLIC_ENDPOINTS.includes(endpoint as (typeof PUBLIC_ENDPOINTS)[number])) {
      return headers;
    }

    if (
      endpoint === "getPlayerGameState" ||
      endpoint === "placePlayerGameBet" ||
      endpoint === "getPlayerGameResults"
    ) {
      const publicGameToken = getPublicGameAccessToken();
      if (publicGameToken) headers.set("Authorization", `Bearer ${publicGameToken}`);
      return headers;
    }

    const state = getState() as AuthSliceSnapshot;
    const token = state.auth?.accessToken ?? authStorage.getAccessToken();
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

interface RefreshAttemptResult {
  ok: boolean;
  error?: FetchBaseQueryError;
}

function getSessionFailureMessage(
  error?: FetchBaseQueryError,
  payload?: ApiResponse<AuthTokensPayload>
): string {
  const errorData = error?.data as
    | { message?: string; errorType?: string }
    | undefined;
  if (errorData?.errorType === "USER_BANNED") {
    return "Your account has been blocked. Contact the administrator.";
  }
  return (
    errorData?.message ||
    payload?.message ||
    "Session expired. Please sign in again."
  );
}

let activeRefreshPromise: Promise<RefreshAttemptResult> | null = null;

async function performTokenRefresh(
  api: Parameters<BaseQueryFn>[1],
  extraOptions: Parameters<BaseQueryFn>[2]
): Promise<RefreshAttemptResult> {
  const state = api.getState() as AuthSliceSnapshot;
  const refreshToken =
    state.auth?.refreshToken ?? authStorage.getRefreshToken();

  if (!refreshToken && !APP_CONFIG.authWithCredentials) {
    api.dispatch(logout());
    authStorage.broadcastLogout();
    toast.error("Session expired. Please sign in again.", {
      id: "session-expired",
    });
    return {
      ok: false,
      error: {
        status: 401,
        data: {
          success: false,
          message: "Session expired. Please sign in again.",
        },
      },
    };
  }

  const refreshResult = await rawFetchBaseQuery(
    {
      url: "/auth/refresh-token",
      method: "POST",
      body: refreshToken ? { token: refreshToken } : {},
    },
    api,
    extraOptions
  );

  const payload = refreshResult.data as
    | ApiResponse<AuthTokensPayload>
    | undefined;

  if (
    !refreshResult.error &&
    payload?.success &&
    payload.data?.accessToken &&
    payload.data?.refreshToken
  ) {
    api.dispatch(
      setTokens({
        accessToken: payload.data.accessToken,
        refreshToken: payload.data.refreshToken,
      })
    );
    return { ok: true };
  }

  api.dispatch(logout());
  authStorage.broadcastLogout();
  setTimeout(() => {
    api.dispatch(baseApi.util.resetApiState());
  }, 0);
  toast.error(getSessionFailureMessage(refreshResult.error, payload), {
    id: "session-expired",
  });

  if (refreshResult.error) {
    return { ok: false, error: refreshResult.error };
  }

  return {
    ok: false,
    error: {
      status: 401,
      data: payload ?? {
        success: false,
        message: "Refresh token is invalid or expired.",
      },
    },
  };
}

function normalizeFailurePayload(
  result: Awaited<ReturnType<typeof rawFetchBaseQuery>>
) {
  if (
    !result.error &&
    result.data &&
    typeof result.data === "object" &&
    "success" in result.data &&
    (result.data as { success?: boolean }).success === false
  ) {
    return {
      error: {
        status: 400,
        data: result.data,
      } as FetchBaseQueryError,
    };
  }
  return result;
}

export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs | CustomQueryArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const rawUrl = typeof args === "string" ? args : args.url;
  const path = normalizePath(rawUrl);

  // Route unintegrated feature endpoints to the mock store while mock mode is enabled
  if (APP_CONFIG.enableMockApi && !isRealApiPath(path)) {
    const method = typeof args === "string" ? "GET" : args.method || "GET";
    const body = typeof args === "string" ? undefined : args.body;
    const params = typeof args === "string" ? undefined : args.params;
    const response = handleMockRequest(rawUrl, method, body, params);
    return { data: response };
  }

  const fetchArgs: string | FetchArgs =
    typeof args === "string"
      ? path
      : {
          url: path,
          method: args.method,
          body: args.body,
          params: args.params as FetchArgs["params"],
        headers: args.headers,
        };

  let result = normalizeFailurePayload(
    await rawFetchBaseQuery(fetchArgs, api, extraOptions)
  );

  if (result.error?.status === 403 && !isPublicAuthPath(path)) {
    const data = result.error.data as
      | { message?: string; errorType?: string }
      | undefined;
    if (data?.errorType === "AGENCY_SUSPENDED") {
      api.dispatch(logout());
      api.dispatch(baseApi.util.resetApiState());
      toast.error("Your agency is suspended or not active. Contact the administrator.", {
        id: "agency-suspended",
      });
    } else {
      toast.error(data?.message || "You do not have access to this page.", {
        id: "page-permission-denied",
      });
      api.dispatch(baseApi.util.invalidateTags([API_TAGS.Auth]));
    }
  }

  // Refresh only on 401 from protected endpoints (never on login or refresh itself)
  const isPublicPlayerGameRequest =
    api.endpoint === "getPlayerGameState" ||
    api.endpoint === "placePlayerGameBet" ||
    api.endpoint === "getPlayerGameResults";
  if (
    result.error?.status === 401 &&
    !isPublicAuthPath(path) &&
    !isPublicPlayerGameRequest
  ) {
    const state = api.getState() as AuthSliceSnapshot;
    if (state.auth?.authMode === "demo") {
      return result;
    }

    if (!activeRefreshPromise) {
      activeRefreshPromise = performTokenRefresh(api, extraOptions).finally(
        () => {
          activeRefreshPromise = null;
        }
      );
    }

    const refreshOutcome = await activeRefreshPromise;
    if (refreshOutcome.ok) {
      result = normalizeFailurePayload(
        await rawFetchBaseQuery(fetchArgs, api, extraOptions)
      );
      // Do not loop if the freshly refreshed access token is still rejected
      if (result.error?.status === 401) {
        api.dispatch(logout());
        authStorage.broadcastLogout();
        setTimeout(() => {
          api.dispatch(baseApi.util.resetApiState());
        }, 0);
      }
      return result;
    }

    return {
      error: refreshOutcome.error ?? result.error,
    };
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: ALL_API_TAGS,
  endpoints: () => ({}),
});
