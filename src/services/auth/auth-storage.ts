import { User } from "@/types/auth.types";
import { DEMO_USERS } from "@/mocks/data/mockUsers";

const USER_STORAGE_KEY = "hugcall_active_session_user";
const ROLE_STORAGE_KEY = "hugcall_session_role";

export const authStorage = {
  getStoredUser(): User | null {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as User;
      }
      return null;
    } catch {
      return null;
    }
  },

  setStoredUser(user: User): void {
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      localStorage.setItem(ROLE_STORAGE_KEY, user.role);
    } catch {
      // Ignore storage errors
    }
  },

  getStoredRole(): string | null {
    try {
      return localStorage.getItem(ROLE_STORAGE_KEY);
    } catch {
      return null;
    }
  },

  setStoredRole(role: string): void {
    try {
      localStorage.setItem(ROLE_STORAGE_KEY, role);
    } catch {
      // Ignore storage errors
    }
  },

  clear(): void {
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
      localStorage.removeItem(ROLE_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  },

  getDemoUser(email: string): User | null {
    const found = DEMO_USERS[email.toLowerCase()];
    if (!found) return null;
    const { passwordHash: _, ...safeUser } = found;
    return safeUser;
  },
};
