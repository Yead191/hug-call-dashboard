import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AuthMode, AuthState, User } from "@/types/auth.types";
import { authStorage } from "@/services/auth/auth-storage";

const initialAuthMode = authStorage.getAuthMode();
const initialAccessToken = authStorage.getAccessToken();
const initialRefreshToken = authStorage.getRefreshToken();
const initialDemoUser =
  initialAuthMode === "demo" ? authStorage.getStoredUser() : null;

const hasApiSessionToHydrate =
  initialAuthMode === "api" && Boolean(initialAccessToken || initialRefreshToken);

const initialState: AuthState = {
  user: initialDemoUser,
  accessToken: initialAccessToken,
  refreshToken: initialRefreshToken,
  authMode: initialAuthMode,
  isAuthenticated: Boolean(initialDemoUser),
  // Wait for live GET /user/profile hydration when resuming an API session on boot
  isLoading: hasApiSessionToHydrate,
  error: null,
};

export interface SetTokensPayload {
  accessToken: string;
  refreshToken: string;
  rememberMe?: boolean;
}

export interface SetCredentialsPayload {
  user: User;
  accessToken?: string;
  refreshToken?: string;
  authMode?: AuthMode;
  rememberMe?: boolean;
}

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setTokens: (state, action: PayloadAction<SetTokensPayload>) => {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.authMode = "api";
      state.error = null;
      authStorage.setTokens(
        {
          accessToken: action.payload.accessToken,
          refreshToken: action.payload.refreshToken,
        },
        action.payload.rememberMe
      );
    },
    setCredentials: (state, action: PayloadAction<SetCredentialsPayload>) => {
      const mode: AuthMode = action.payload.authMode ?? "demo";
      state.user = action.payload.user;
      state.authMode = mode;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.error = null;

      if (action.payload.accessToken && action.payload.refreshToken) {
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        authStorage.setTokens(
          {
            accessToken: action.payload.accessToken,
            refreshToken: action.payload.refreshToken,
          },
          action.payload.rememberMe
        );
      }
      authStorage.setStoredUser(action.payload.user, mode);
    },
    setUser: (state, action: PayloadAction<User>) => {
      const mode: AuthMode = state.authMode ?? "api";
      state.user = action.payload;
      state.authMode = mode;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.error = null;
      authStorage.setStoredUser(action.payload, mode);
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.authMode = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
      authStorage.clear();
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
  },
});

export const {
  setTokens,
  setCredentials,
  setUser,
  logout,
  setLoading,
  setError,
} = authSlice.actions;
export default authSlice.reducer;
