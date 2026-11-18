import { User } from "@/types/auth.types";
import { getAdminsList } from "@/features/admins/mock/mockAdmins";
import { permissionsForPageGrants } from "@/lib/pageGrants";
import { findAgencyAccount, toAgencySession } from "@/features/auth/mock/agencyAccounts";

export const DEMO_USERS: Record<string, User & { passwordHash: string }> = {
  "superadmin@hugcall.com": {
    id: "usr-super-01",
    fullName: "Alex Rivera",
    email: "superadmin@hugcall.com",
    role: "SUPER_ADMIN",
    status: "ACTIVE",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    createdAt: "2025-01-10T08:00:00Z",
    passwordHash: "Password123!",
  },
  "admin@hugcall.com": {
    id: "adm-02",
    fullName: "Sarah Chen",
    email: "admin@hugcall.com",
    role: "ADMIN",
    status: "ACTIVE",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    createdAt: "2025-02-15T10:30:00Z",
    passwordHash: "Password123!",
  },
  "fatima.safety@hugcall.com": {
    id: "adm-04",
    fullName: "Fatima Zahra",
    email: "fatima.safety@hugcall.com",
    role: "ADMIN",
    status: "ACTIVE",
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    createdAt: "2025-04-12T09:00:00Z",
    passwordHash: "Password123!",
  },
  "agency@hugcall.com": {
    id: "usr-agency-01",
    fullName: "Elena Rostova",
    email: "agency@hugcall.com",
    role: "AGENCY",
    agencyId: "agn-001",
    agencyName: "Royal Stars Media",
    status: "ACTIVE",
    avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    createdAt: "2025-03-01T12:00:00Z",
    passwordHash: "Password123!",
  },
};

export function updateDemoProfile(
  email: string,
  patch: { fullName: string; avatarUrl?: string }
): User {
  const current = DEMO_USERS[email.toLowerCase()];
  if (!current) throw new Error("Account not found.");
  current.fullName = patch.fullName.trim();
  current.avatarUrl = patch.avatarUrl;
  const { passwordHash: _, ...safeUser } = current;
  return safeUser;
}

export function changeDemoPassword(email: string, currentPassword: string, nextPassword: string): void {
  const current = DEMO_USERS[email.toLowerCase()];
  if (!current || current.passwordHash !== currentPassword) {
    throw new Error("Current password is incorrect.");
  }
  current.passwordHash = nextPassword;
}

export function getDemoSession(email: string): User | null {
  const agency = findAgencyAccount(email);
  if (agency) {
    if (!agency.emailVerified || agency.status !== "ACTIVE") return null;
    return toAgencySession(agency);
  }

  const demo = DEMO_USERS[email.toLowerCase()];
  if (!demo) return null;
  const { passwordHash: _, ...safeUser } = demo;
  if (safeUser.role !== "ADMIN") return safeUser;

  const record = getAdminsList().find((admin) => admin.email.toLowerCase() === email.toLowerCase());
  if (!record || record.role !== "ADMIN" || record.status !== "ACTIVE") return null;

  return {
    ...safeUser,
    id: record.id,
    fullName: record.fullName,
    avatarUrl: record.avatarUrl,
    permissions: permissionsForPageGrants(record.permissions),
  };
}
