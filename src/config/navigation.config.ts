import {
  LayoutDashboard,
  ShieldCheck,
  Building2,
  Users,
  Video,
  Radio,
  Gamepad2,
  Gem,
  ShoppingBag,
  ArrowDownToLine,
  Flag,
  Settings,
  UserCheck,
  HelpCircle,
  FileText,
  BadgeDollarSign,
  BellRing,
  Gift,
  LucideIcon,
} from "lucide-react";
import { Role, Permission } from "@/types/permission.types";
import { ROUTES } from "@/routes/routePaths";

export interface NavItemConfig {
  title: string;
  path: string;
  icon: LucideIcon;
  badge?: string;
  group?: string;
  allowedRoles?: Role[];
  requiredPermissions?: Permission[];
  superAdminOnly?: boolean;
}

export const NAVIGATION_ITEMS: NavItemConfig[] = [
  // Core
  {
    title: "Dashboard",
    path: ROUTES.DASHBOARD,
    icon: LayoutDashboard,
    group: "OVERVIEW",
    requiredPermissions: ["dashboard:view"],
  },

  // Super Admin Management
  {
    title: "Sub Admins",
    path: ROUTES.ADMINS,
    icon: ShieldCheck,
    group: "MANAGEMENT",
    allowedRoles: ["SUPER_ADMIN"],
    superAdminOnly: true,
    requiredPermissions: ["admins:view"],
  },
  {
    title: "Agencies",
    path: ROUTES.AGENCIES,
    icon: Building2,
    group: "MANAGEMENT",
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["agencies:view"],
  },

  // User management APIs are available only to super admins and sub admins.
  {
    title: "Users",
    path: ROUTES.USERS,
    icon: Users,
    group: "MANAGEMENT",
    allowedRoles: ["SUPER_ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["users:view"],
  },
  {
    title: "Hosts",
    path: ROUTES.HOSTS,
    icon: Video,
    group: "MANAGEMENT",
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["hosts:view"],
  },
  {
    title: "Verification Queue",
    path: ROUTES.VERIFICATION,
    icon: UserCheck,
    group: "MEMBERSHIP",
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
    requiredPermissions: ["verification:view"],
  },
  {
    title: "Host Verification",
    path: ROUTES.HOST_VERIFICATION,
    icon: UserCheck,
    group: "MEMBERSHIP",
    allowedRoles: ["SUPER_ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["verification:view"],
  },

  // Streaming & Social
  {
    title: "Live Streams",
    path: ROUTES.LIVE_STREAMS,
    icon: Radio,
    group: "BROADCASTING",
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["live_streams:view"],
  },
  {
    title: "Party Rooms",
    path: ROUTES.PARTY_ROOMS,
    icon: Users,
    group: "BROADCASTING",
    allowedRoles: ["SUPER_ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["party_rooms:view"],
  },
  {
    title: "Games",
    path: ROUTES.GAMES,
    icon: Gamepad2,
    group: "BROADCASTING",
    allowedRoles: ["SUPER_ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["games:view"],
  },

  // Financial Workflows
  {
    title: "Diamond Packages",
    path: ROUTES.DIAMOND_PACKAGES,
    icon: Gem,
    group: "FINANCE",
    allowedRoles: ["SUPER_ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["diamond_packages:view"],
  },
  {
    title: "Payment Methods",
    path: ROUTES.PAYMENT_METHODS,
    icon: ShoppingBag,
    group: "FINANCE",
    allowedRoles: ["SUPER_ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["payment_methods:view"],
  },
  {
    title: "Push Notifications",
    path: ROUTES.PUSH_NOTIFICATIONS,
    icon: BellRing,
    group: "BROADCASTING",
    allowedRoles: ["SUPER_ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["notifications:view"],
  },
  {
    title: "Gifts",
    path: ROUTES.GIFTS,
    icon: Gift,
    group: "BROADCASTING",
    allowedRoles: ["SUPER_ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["gifts:view"],
  },
  {
    title: "Buy Requests",
    path: ROUTES.BUY_REQUESTS,
    icon: ShoppingBag,
    group: "FINANCE",
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["buy_requests:view"],
  },
  {
    title: "Withdrawals",
    path: ROUTES.WITHDRAWALS,
    icon: ArrowDownToLine,
    group: "FINANCE",
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["withdrawals:view"],
  },

  // Safety & Moderation
  {
    title: "Reports",
    path: ROUTES.REPORTS,
    icon: Flag,
    group: "SAFETY & MODERATION",
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["reports:view"],
  },
  {
    title: "Ban List",
    path: ROUTES.BANS,
    icon: ShieldCheck,
    group: "SAFETY & MODERATION",
    allowedRoles: ["SUPER_ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["bans:view"],
  },
  {
    title: "Suspensions",
    path: ROUTES.SUSPENSIONS,
    icon: UserCheck,
    group: "SAFETY & MODERATION",
    allowedRoles: ["SUPER_ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["suspensions:view"],
  },
  {
    title: "Support Tickets",
    path: ROUTES.SUPPORT_TICKETS,
    icon: HelpCircle,
    group: "SAFETY & MODERATION",
    allowedRoles: ["SUPER_ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["support:view"],
  },

  // Agency Specific Workflows
  {
    title: "Host Management",
    path: ROUTES.HOST_MANAGEMENT,
    icon: Video,
    group: "AGENCY PORTAL",
    allowedRoles: ["AGENCY"],
    requiredPermissions: ["agency_hosts:view"],
  },
  {
    title: "Earnings & Commissions",
    path: ROUTES.EARNINGS_COMMISSIONS,
    icon: BadgeDollarSign,
    group: "AGENCY PORTAL",
    allowedRoles: ["AGENCY"],
    requiredPermissions: ["earnings:view"],
  },
  {
    title: "Sell Diamonds",
    path: ROUTES.DIAMONDS_SELL,
    icon: Gem,
    group: "AGENCY PORTAL",
    allowedRoles: ["AGENCY"],
    requiredPermissions: ["diamonds_sell:view"],
  },
  {
    title: "Help Center",
    path: ROUTES.HELP_CENTER,
    icon: HelpCircle,
    group: "AGENCY PORTAL",
    allowedRoles: ["AGENCY"],
    requiredPermissions: ["support:view"],
  },
  {
    title: "Terms & Conditions",
    path: ROUTES.TERMS_CONDITIONS,
    icon: FileText,
    group: "AGENCY PORTAL",
    allowedRoles: ["AGENCY"],
  },

  // Settings
  {
    title: "Settings",
    path: ROUTES.SETTINGS,
    icon: Settings,
    group: "SYSTEM",
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    title: "Audit Logs",
    path: ROUTES.AUDIT_LOGS,
    icon: FileText,
    group: "SYSTEM",
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SUB_ADMIN"],
    requiredPermissions: ["audit_logs:view"],
  },
  {
    title: "Account Settings",
    path: ROUTES.ACCOUNT_SETTINGS,
    icon: Settings,
    group: "SYSTEM",
    allowedRoles: ["ADMIN"],
  },
];
