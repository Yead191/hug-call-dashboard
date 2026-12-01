import { AuthMode, User } from "@/types/auth.types";
import { DEMO_USERS } from "@/mocks/data/mockUsers";

const ACCESS_TOKEN_KEY = "hugcall_access_token";
const REFRESH_TOKEN_KEY = "hugcall_refresh_token";
const AUTH_MODE_KEY = "hugcall_auth_mode";
const REMEMBER_ME_KEY = "hugcall_remember_me";
const USER_STORAGE_KEY = "hugcall_active_session_user";
const ROLE_STORAGE_KEY = "hugcall_session_role";

const AUTH_CHANNEL_NAME = "hugcall_auth_sync";

function getStorage(rememberMe?: boolean): Storage {
  if (typeof window === "undefined") {
    throw new Error("Storage unavailable outside browser");
  }
  const shouldPersist =
    rememberMe !== undefined
      ? rememberMe
      : window.localStorage.getItem(REMEMBER_ME_KEY) === "true";
  return shouldPersist ? window.localStorage : window.sessionStorage;
}

function readFromAnyStorage(key: string): string | null {
  try {
    return (
      window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key)
    );
  } catch {
    return null;
  }
}

function removeFromAllStorages(key: string): void {
  try {
    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

export const authStorage = {
  getAccessToken(): string | null {
    return readFromAnyStorage(ACCESS_TOKEN_KEY);
  },

  getRefreshToken(): string | null {
    return readFromAnyStorage(REFRESH_TOKEN_KEY);
  },

  getAuthMode(): AuthMode | null {
    const mode = readFromAnyStorage(AUTH_MODE_KEY);
    if (mode === "api" || mode === "demo") return mode;
    if (this.getStoredUser()) return "demo";
    if (this.getAccessToken() || this.getRefreshToken()) return "api";
    return null;
  },

  isRememberMe(): boolean {
    try {
      return window.localStorage.getItem(REMEMBER_ME_KEY) === "true";
    } catch {
      return false;
    }
  },

  setTokens(
    tokens: { accessToken: string; refreshToken: string },
    rememberMe?: boolean
  ): void {
    try {
      if (rememberMe !== undefined) {
        if (rememberMe) {
          window.localStorage.setItem(REMEMBER_ME_KEY, "true");
        } else {
          window.localStorage.removeItem(REMEMBER_ME_KEY);
        }
      }
      const target = getStorage(rememberMe);
      // Clear stale tokens from the other storage bucket before writing
      removeFromAllStorages(ACCESS_TOKEN_KEY);
      removeFromAllStorages(REFRESH_TOKEN_KEY);
      removeFromAllStorages(AUTH_MODE_KEY);

      target.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
      target.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
      target.setItem(AUTH_MODE_KEY, "api");
    } catch {
      // Ignore storage errors
    }
  },

  getStoredUser(): User | null {
    try {
      const raw = readFromAnyStorage(USER_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as User;
      }
      return null;
    } catch {
      return null;
    }
  },

  setStoredUser(user: User, mode: AuthMode = "demo"): void {
    try {
      const target = mode === "demo" ? window.localStorage : getStorage();
      target.setItem(AUTH_MODE_KEY, mode);
      target.setItem(ROLE_STORAGE_KEY, user.role);
      // Only persist full user object in demo mode; API sessions hydrate live from GET /user/profile
      if (mode === "demo") {
        target.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } else {
        removeFromAllStorages(USER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  },

  getStoredRole(): string | null {
    return readFromAnyStorage(ROLE_STORAGE_KEY);
  },

  setStoredRole(role: string): void {
    try {
      window.localStorage.setItem(ROLE_STORAGE_KEY, role);
    } catch {
      // Ignore storage errors
    }
  },

  clear(): void {
    removeFromAllStorages(ACCESS_TOKEN_KEY);
    removeFromAllStorages(REFRESH_TOKEN_KEY);
    removeFromAllStorages(AUTH_MODE_KEY);
    removeFromAllStorages(USER_STORAGE_KEY);
    removeFromAllStorages(ROLE_STORAGE_KEY);
    try {
      window.localStorage.removeItem(REMEMBER_ME_KEY);
    } catch {
      // Ignore storage errors
    }
  },

  broadcastLogout(): void {
    try {
      if (typeof BroadcastChannel !== "undefined") {
        const channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
        channel.postMessage({ type: "LOGOUT" });
        channel.close();
      }
    } catch {
      // Ignore BroadcastChannel errors
    }
  },

  subscribeToLogout(onRemoteLogout: () => void): () => void {
    let channel: BroadcastChannel | null = null;

    const handleStorage = (event: StorageEvent) => {
      if (
        (event.key === REFRESH_TOKEN_KEY || event.key === USER_STORAGE_KEY) &&
        event.newValue === null
      ) {
        onRemoteLogout();
      }
    };

    try {
      if (typeof BroadcastChannel !== "undefined") {
        channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
        channel.onmessage = (event) => {
          if (event.data?.type === "LOGOUT") {
            onRemoteLogout();
          }
        };
      }
    } catch {
      // Ignore BroadcastChannel errors
    }

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
      channel?.close();
    };
  },

  getDemoUser(email: string): User | null {
    const found = DEMO_USERS[email.toLowerCase()];
    if (!found) return null;
    const { passwordHash: _, ...safeUser } = found;
    return safeUser;
  },
};
