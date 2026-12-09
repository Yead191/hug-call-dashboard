import { ROUTES } from "@/routes/routePaths";
import { AdminPermissionOption } from "../types/admin.types";

export const PERMISSION_OPTIONS: AdminPermissionOption[] = [
  { key: ROUTES.DASHBOARD, label: "Dashboard" },
  { key: ROUTES.ADMINS, label: "Administrators" },
  { key: ROUTES.AGENCIES, label: "Agencies" },
  { key: ROUTES.USERS, label: "Users" },
  { key: ROUTES.HOSTS, label: "Hosts" },
  { key: ROUTES.VERIFICATION, label: "Verification Queue" },
  { key: ROUTES.HOST_VERIFICATION, label: "Host Verification" },
  { key: ROUTES.LIVE_STREAMS, label: "Live Streams" },
  { key: ROUTES.PARTY_ROOMS, label: "Party Rooms" },
  { key: ROUTES.GAMES, label: "Games" },
  { key: ROUTES.GIFTS, label: "Gifts" },
  { key: ROUTES.PUSH_NOTIFICATIONS, label: "Push Notifications" },
  { key: ROUTES.DIAMOND_PACKAGES, label: "Diamond Packages" },
  { key: ROUTES.BUY_REQUESTS, label: "Buy Requests" },
  { key: ROUTES.WITHDRAWALS, label: "Withdrawals" },
  { key: ROUTES.REPORTS, label: "Reports" },
  { key: ROUTES.BANS, label: "Ban List" },
  { key: ROUTES.SUSPENSIONS, label: "Suspensions" },
  { key: ROUTES.SUPPORT_TICKETS, label: "Support Tickets" },
  { key: ROUTES.AUDIT_LOGS, label: "Audit Logs" },
  { key: ROUTES.SETTINGS, label: "Platform Settings" },
];
