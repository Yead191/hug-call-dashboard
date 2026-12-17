import { ROUTES } from "@/routes/routePaths";

export interface RouteTitleInfo {
  title: string;
  category?: string;
  description?: string;
}

export const ROUTE_TITLES: Record<string, RouteTitleInfo> = {
  [ROUTES.DASHBOARD]: {
    title: "Dashboard",
    category: "Overview",
    description: "Real-time metrics, live stream performance, and platform financial health",
  },
  [ROUTES.ADMINS]: {
    title: "Sub Admins",
    category: "Platform Control",
    description: "Manage sub-admin accounts and their dashboard page access",
  },
  [ROUTES.AGENCIES]: {
    title: "Agencies",
    category: "Platform Control",
    description: "Agency partner management, contract tiers, and commission oversight",
  },
  [ROUTES.USERS]: {
    title: "Users",
    category: "Membership",
    description: "Directory of platform users, balances, verification, and safety status",
  },
  [ROUTES.HOSTS]: {
    title: "Hosts",
    category: "Membership",
    description: "Verified creators, talent agencies, performance, and stream metrics",
  },
  [ROUTES.NOTIFICATIONS]: {
    title: "Notifications",
    category: "Admin workspace",
    description: "Shared operational updates for administrators and agency workflows",
  },
  [ROUTES.LIVE_STREAMS]: {
    title: "Live Streams",
    category: "Broadcasting",
    description: "Real-time active broadcasts, viewer counts, and safety moderation",
  },
  [ROUTES.PARTY_ROOMS]: {
    title: "Party Rooms",
    category: "Broadcasting",
    description: "Multi-seat audio and video party rooms, moderation, and gift turnover",
  },
  [ROUTES.GAMES]: {
    title: "Games",
    category: "Broadcasting",
    description: "Interactive gaming sessions, bet turnover, and platform revenue cuts",
  },
  [ROUTES.TASKS]: {
    title: "Tasks",
    category: "Platform Control",
    description: "Configure user tasks, progress targets, diamond rewards, and visibility",
  },
  [ROUTES.DIAMOND_PACKAGES]: {
    title: "Diamond Packages",
    category: "Finance",
    description: "In-app currency packages, bonus tiers, and pricing configurations",
  },
  [ROUTES.BUY_REQUESTS]: {
    title: "Buy Requests",
    category: "Finance",
    description: "Wholesale manual payment requests and diamond top-up approvals",
  },
  [ROUTES.WITHDRAWALS]: {
    title: "Withdrawals",
    category: "Finance",
    description: "Host payout requests, payment gateway settlement, and audit verification",
  },
  [ROUTES.REPORTS]: {
    title: "Reports & Safety",
    category: "Safety & Moderation",
    description: "User flagged reports, harassment incidents, and moderation resolutions",
  },
  [ROUTES.MODERATION_REPORTS]: {
    title: "Moderation Reports",
    category: "Safety & Moderation",
    description: "Content moderation queue, flagged transcripts, and visual reviews",
  },
  [ROUTES.SAFETY_REPORTS]: {
    title: "Safety Reports",
    category: "Safety & Moderation",
    description: "Emergency trust & safety tickets, impersonation, and severe violations",
  },
  [ROUTES.BANS]: {
    title: "Bans",
    category: "Safety & Moderation",
    description: "Permanently and conditionally restricted accounts and hardware identifiers",
  },
  [ROUTES.SUSPENSIONS]: {
    title: "Suspensions",
    category: "Safety & Moderation",
    description: "Time-based account suspensions, appeals, and safety timeouts",
  },
  [ROUTES.HOST_MANAGEMENT]: {
    title: "Host Management",
    category: "Agency Portal",
    description: "Signed creators, streaming quotas, performance tiers, and revenue shares",
  },
  [ROUTES.EARNINGS_COMMISSIONS]: {
    title: "Earnings & Commissions",
    category: "Agency Portal",
    description: "Agency revenue share calculations, monthly payout archives, and ledger",
  },
  [ROUTES.DIAMONDS_SELL]: {
    title: "Sell Diamonds",
    category: "Agency Portal",
    description: "Distribute wholesale diamonds directly to contracted agency creators",
  },
  [ROUTES.HELP_CENTER]: {
    title: "Help Center",
    category: "Agency Portal",
    description: "Partner desk escalations, SLA priority support, and operations hotlines",
  },
  [ROUTES.TERMS_CONDITIONS]: {
    title: "Terms & Conditions",
    category: "Agency Portal",
    description: "Agency commercial contract, talent obligations, and compliance guidelines",
  },
  [ROUTES.AUDIT_LOGS]: {
    title: "Audit Logs",
    category: "Operations",
    description: "Immutable security trail of administrative actions, edits, and overrides",
  },
  [ROUTES.LOGIN]: {
    title: "Sign In",
    category: "Authentication",
    description: "Enterprise administration and operations sign in",
  },
  [ROUTES.FORGOT_PASSWORD]: {
    title: "Forgot Password",
    category: "Authentication",
    description: "Account recovery and security credential dispatch",
  },
  [ROUTES.VERIFY_OTP]: {
    title: "Verify Security Code",
    category: "Authentication",
    description: "Multi-factor OTP verification",
  },
  [ROUTES.RESET_PASSWORD]: {
    title: "Reset Password",
    category: "Authentication",
    description: "Configure new account password",
  },
  [ROUTES.RESET_ACCOUNT]: {
    title: "Reset Account",
    category: "Authentication",
    description: "Configure new account password",
  },
  [ROUTES.SETTINGS]: {
    title: "Platform Settings",
    category: "System",
    description: "Global system configuration, maintenance triggers, and economic policies",
  },
  [ROUTES.ACCOUNT_SETTINGS]: {
    title: "Account Settings",
    category: "System",
    description: "Administrator credentials, notification preferences, and security keys",
  },
  [ROUTES.PROFILE_SETTINGS]: {
    title: "Profile Settings",
    category: "Account",
    description: "Personal identity details, avatar, contact information, and role clearance",
  },
};

export function getRouteTitleInfo(pathname: string): RouteTitleInfo {
  // Exact match
  if (ROUTE_TITLES[pathname]) {
    return ROUTE_TITLES[pathname];
  }

  // Prefix match (for detail pages like /users/usr-01)
  for (const [route, info] of Object.entries(ROUTE_TITLES)) {
    if (route !== ROUTES.DASHBOARD && pathname.startsWith(route)) {
      return {
        title: `${info.title} Details`,
        category: info.category,
        description: info.description,
      };
    }
  }

  // Fallback from pathname segment
  const lastSegment = pathname.split("/").filter(Boolean).pop() || "Dashboard";
  const formatted = lastSegment
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");

  return {
    title: formatted,
    category: "Workspace",
  };
}
