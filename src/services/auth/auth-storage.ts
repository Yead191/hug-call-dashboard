/**
 * Safe Session Storage Interface
 * In enterprise production, authorization relies on HttpOnly SameSite cookies.
 * For client-side mock/session state resolution, we store non-sensitive session indicator.
 */

const SESSION_KEY = "hugcall_session_role";

export const authStorage = {
  getStoredRole(): string | null {
    try {
      return sessionStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  },
  setStoredRole(role: string): void {
    try {
      sessionStorage.setItem(SESSION_KEY, role);
    } catch {
      // Silently catch storage errors
    }
  },
  clear(): void {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Silently catch storage errors
    }
  },
};
