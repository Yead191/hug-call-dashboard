import { User } from "@/types/auth.types";

export type AgencyApplicationStatus = "PENDING" | "ACTIVE" | "SUSPENDED";

export interface AgencyAccount {
  id: string;
  agencyName: string;
  ownerName: string;
  phone: string;
  email: string;
  password: string;
  emailVerified: boolean;
  status: AgencyApplicationStatus;
  verificationCode: string;
  codeExpiresAt: number;
  createdAt: string;
}

export interface RegisterAgencyInput {
  agencyName: string;
  ownerName: string;
  phone: string;
  email: string;
  password: string;
}

const CODE_TTL_MS = 10 * 60 * 1000;

function createCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

const accounts: AgencyAccount[] = [
  {
    id: "agn-001",
    agencyName: "Royal Stars Media",
    ownerName: "Elena Rostova",
    phone: "+880 1711 000222",
    email: "agency@hugcall.com",
    password: "Password123!",
    emailVerified: true,
    status: "ACTIVE",
    verificationCode: "",
    codeExpiresAt: 0,
    createdAt: "2025-03-01T12:00:00Z",
  },
];

export function findAgencyAccount(email: string): AgencyAccount | undefined {
  return accounts.find((account) => account.email === email.trim().toLowerCase());
}

export function registerAgencyAccount(input: RegisterAgencyInput): AgencyAccount {
  const email = input.email.trim().toLowerCase();
  if (findAgencyAccount(email)) {
    throw new Error("An agency with this email already exists.");
  }

  const account: AgencyAccount = {
    id: `agn-${Date.now()}`,
    agencyName: input.agencyName.trim(),
    ownerName: input.ownerName.trim(),
    phone: input.phone.trim(),
    email,
    password: input.password,
    emailVerified: false,
    status: "PENDING",
    verificationCode: createCode(),
    codeExpiresAt: Date.now() + CODE_TTL_MS,
    createdAt: new Date().toISOString(),
  };
  accounts.unshift(account);
  return account;
}

export function resendAgencyCode(email: string): AgencyAccount {
  const account = findAgencyAccount(email);
  if (!account) throw new Error("Application not found.");
  if (account.emailVerified) throw new Error("This email is already verified.");
  account.verificationCode = createCode();
  account.codeExpiresAt = Date.now() + CODE_TTL_MS;
  return account;
}

export function verifyAgencyEmail(email: string, code: string): AgencyAccount {
  const account = findAgencyAccount(email);
  if (!account) throw new Error("Application not found.");
  if (account.emailVerified) return account;
  if (!account.verificationCode || Date.now() > account.codeExpiresAt) {
    throw new Error("This code has expired. Send a new one.");
  }
  if (account.verificationCode !== code.trim()) {
    throw new Error("That code does not match.");
  }
  account.emailVerified = true;
  account.verificationCode = "";
  account.codeExpiresAt = 0;
  return account;
}

export function toAgencySession(account: AgencyAccount): User {
  return {
    id: account.id,
    fullName: account.ownerName,
    email: account.email,
    role: "AGENCY",
    agencyId: account.id,
    agencyName: account.agencyName,
    emailVerified: account.emailVerified,
    status: account.status === "ACTIVE" ? "ACTIVE" : "INACTIVE",
    createdAt: account.createdAt,
  };
}
