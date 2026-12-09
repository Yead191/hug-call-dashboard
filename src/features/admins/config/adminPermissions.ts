import { ROUTES } from "@/routes/routePaths";
import { AdminPermissionOption } from "../types/admin.types";

export const PERMISSION_OPTIONS: AdminPermissionOption[] = [
  {
    key: ROUTES.DASHBOARD,
    label: "Dashboard",
    description: "Full access to the dashboard.",
    category: "Overview",
  },
  {
    key: ROUTES.ADMINS,
    label: "Administrators",
    description: "Full access to administrator management and profiles.",
    category: "Management",
  },
  {
    key: ROUTES.AGENCIES,
    label: "Agencies",
    description: "Full access to agency management and profiles.",
    category: "Management",
  },
  {
    key: ROUTES.USERS,
    label: "Users",
    description: "Full access to user management and profiles.",
    category: "Management",
  },
  {
    key: ROUTES.HOSTS,
    label: "Hosts",
    description: "Full access to host management and profiles.",
    category: "Management",
  },
  {
    key: ROUTES.VERIFICATION,
    label: "Verification Queue",
    description: "Full access to the verification queue.",
    category: "Management",
  },
  {
    key: ROUTES.HOST_VERIFICATION,
    label: "Host Verification",
    description: "Full access to host verification review.",
    category: "Management",
  },
  {
    key: ROUTES.LIVE_STREAMS,
    label: "Live Streams",
    description: "Full access to live stream monitoring and moderation.",
    category: "Broadcasting",
  },
  {
    key: ROUTES.PARTY_ROOMS,
    label: "Party Rooms",
    description: "Full access to party rooms and moderation.",
    category: "Broadcasting",
  },
  {
    key: ROUTES.GAMES,
    label: "Games",
    description: "Full access to game settings, reports, rounds, and players.",
    category: "Broadcasting",
  },
  {
    key: ROUTES.GIFTS,
    label: "Gifts",
    description: "Full access to gifts and gift categories.",
    category: "Broadcasting",
  },
  {
    key: ROUTES.PUSH_NOTIFICATIONS,
    label: "Push Notifications",
    description: "Full access to notification campaigns.",
    category: "Broadcasting",
  },
  {
    key: ROUTES.DIAMOND_PACKAGES,
    label: "Coin Packages",
    description: "Full access to coin package configuration.",
    category: "Finance",
  },
  {
    key: ROUTES.BUY_REQUESTS,
    label: "Buy Requests",
    description: "Full access to buy request review and decisions.",
    category: "Finance",
  },
  {
    key: ROUTES.WITHDRAWALS,
    label: "Withdrawals",
    description: "Full access to withdrawal review and decisions.",
    category: "Finance",
  },
  {
    key: ROUTES.REPORTS,
    label: "Reports",
    description: "Full access to reports and moderation actions.",
    category: "Safety & Support",
  },
  {
    key: ROUTES.BANS,
    label: "Ban List",
    description: "Full access to the platform ban list and actions.",
    category: "Safety & Support",
  },
  {
    key: ROUTES.SUSPENSIONS,
    label: "Suspensions",
    description: "Full access to account suspensions and actions.",
    category: "Safety & Support",
  },
  {
    key: ROUTES.SUPPORT_TICKETS,
    label: "Support Tickets",
    description: "Full access to support tickets and ticket actions.",
    category: "Safety & Support",
  },
  {
    key: ROUTES.AUDIT_LOGS,
    label: "Audit Logs",
    description: "Full access to administrative audit logs.",
    category: "System",
  },
  {
    key: ROUTES.SETTINGS,
    label: "Platform Settings",
    description: "Full access to platform settings.",
    category: "System",
  },
];
