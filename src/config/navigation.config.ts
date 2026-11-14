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
  Ban,
  Settings,
  UserCheck,
  HelpCircle,
  FileText,
  BadgeDollarSign,
  AlertTriangle,
  History,
  Lock,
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
}

export const NAVIGATION_ITEMS: NavItemConfig[] = [
  // Core
  {
    title: "Dashboard",
    path: ROUTES.DASHBOARD,
    icon: LayoutDashboard,
    group: "OVERVIEW",
  },

  // Super Admin Management
  {
    title: "Administrators",
    path: ROUTES.ADMINS,
    icon: ShieldCheck,
    group: "PLATFORM CONTROL",
    allowedRoles: ["SUPER_ADMIN"],
    requiredPermissions: ["admins:view"],
  },
  {
    title: "Agencies",
    path: ROUTES.AGENCIES,
    icon: Building2,
    group: "PLATFORM CONTROL",
    allowedRoles: ["SUPER_ADMIN"],
    requiredPermissions: ["agencies:view"],
  },

  // User & Host Management (Super Admin & Admin)
  {
    title: "Users",
    path: ROUTES.USERS,
    icon: Users,
    group: "MEMBERSHIP",
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
    requiredPermissions: ["users:view"],
  },
  {
    title: "Hosts",
    path: ROUTES.HOSTS,
    icon: Video,
    group: "MEMBERSHIP",
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
    requiredPermissions: ["hosts:view"],
  },
  {
    title: "Verification Queue",
    path: ROUTES.VERIFICATION,
    icon: UserCheck,
    group: "MEMBERSHIP",
    allowedRoles: ["ADMIN"],
    requiredPermissions: ["verification:view"],
  },

  // Streaming & Social
  {
    title: "Live Streams",
    path: ROUTES.LIVE_STREAMS,
    icon: Radio,
    group: "BROADCASTING",
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
    requiredPermissions: ["live_streams:view"],
  },
  {
    title: "Party Rooms",
    path: ROUTES.PARTY_ROOMS,
    icon: Users,
    group: "BROADCASTING",
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
    requiredPermissions: ["party_rooms:view"],
  },
  {
    title: "Games",
    path: ROUTES.GAMES,
    icon: Gamepad2,
    group: "BROADCASTING",
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
    requiredPermissions: ["games:view"],
  },

  // Financial Workflows
  {
    title: "Diamond Packages",
    path: ROUTES.DIAMOND_PACKAGES,
    icon: Gem,
    group: "FINANCE",
    allowedRoles: ["SUPER_ADMIN"],
    requiredPermissions: ["diamond_packages:view"],
  },
  {
    title: "Buy Requests",
    path: ROUTES.BUY_REQUESTS,
    icon: ShoppingBag,
    group: "FINANCE",
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
    requiredPermissions: ["buy_requests:view"],
  },
  {
    title: "Withdrawals",
    path: ROUTES.WITHDRAWALS,
    icon: ArrowDownToLine,
    group: "FINANCE",
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
    requiredPermissions: ["withdrawals:view"],
  },

  // Safety & Moderation
  {
    title: "Reports",
    path: ROUTES.REPORTS,
    icon: Flag,
    group: "SAFETY & MODERATION",
    allowedRoles: ["SUPER_ADMIN"],
    requiredPermissions: ["reports:view"],
  },
  {
    title: "Moderation Reports",
    path: ROUTES.MODERATION_REPORTS,
    icon: Flag,
    group: "SAFETY & MODERATION",
    allowedRoles: ["ADMIN"],
    requiredPermissions: ["reports:view"],
  },
  {
    title: "Safety Reports",
    path: ROUTES.SAFETY_REPORTS,
    icon: AlertTriangle,
    group: "SAFETY & MODERATION",
    allowedRoles: ["ADMIN"],
    requiredPermissions: ["reports:view"],
  },
  {
    title: "Suspensions",
    path: ROUTES.SUSPENSIONS,
    icon: Lock,
    group: "SAFETY & MODERATION",
    allowedRoles: ["ADMIN"],
    requiredPermissions: ["suspensions:view"],
  },
  {
    title: "Bans",
    path: ROUTES.BANS,
    icon: Ban,
    group: "SAFETY & MODERATION",
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
    requiredPermissions: ["bans:view"],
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

  // Operations & Auditing
  {
    title: "Audit Logs",
    path: ROUTES.AUDIT_LOGS,
    icon: History,
    group: "OPERATIONS",
    allowedRoles: ["SUPER_ADMIN"],
    requiredPermissions: ["audit_logs:view"],
  },

  // Settings
  {
    title: "Settings",
    path: ROUTES.SETTINGS,
    icon: Settings,
    group: "SYSTEM",
    allowedRoles: ["SUPER_ADMIN", "AGENCY"],
  },
  {
    title: "Account Settings",
    path: ROUTES.ACCOUNT_SETTINGS,
    icon: Settings,
    group: "SYSTEM",
    allowedRoles: ["ADMIN"],
  },
];
