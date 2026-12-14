export const ROUTES = {
  // Public Auth
  LOGIN: "/login",
  APPLY: "/agency/register",
  VERIFY_EMAIL: "/agency/register/verify",
  AGENCY_PENDING: "/agency/register/success",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
  RESET_ACCOUNT: "/reset-account",
  VERIFY_OTP: "/verify-otp",

  // Core Dashboards
  DASHBOARD: "/dashboard",

  // Core Management
  ADMINS: "/sub-admins",
  ADMIN_DETAILS: (id: string = ":id") => `/sub-admins/${id}`,
  AGENCIES: "/agencies",
  AGENCY_DETAILS: (id: string = ":id") => `/agencies/${id}`,
  AGENCY_ADMIN: "/agency-admin",
  AGENCY_APPLICATIONS: "/agency-admin/applications",
  AGENCY_SELLER_REQUESTS: "/agency-admin/seller-requests",
  AGENCY_SELLER_PACKAGES: "/agency-admin/seller-packages",
  AGENCY_SELLER_ORDERS: "/agency-admin/seller-orders",
  AGENCY_SELLER_TRANSFERS: "/agency-admin/seller-transfers",
  AGENCY_COMMISSION_SETTINGS: "/agency-admin/commission-settings",
  USERS: "/users",
  USER_DETAILS: (id: string = ":id") => `/users/${id}`,
  HOSTS: "/hosts",
  HOST_DETAILS: (id: string = ":id") => `/hosts/${id}`,
  VERIFICATION: "/verification",
  VERIFICATION_DETAILS: (id: string = ":id") => `/verification/${id}`,
  HOST_VERIFICATION: "/host-verification",

  // Streaming & Social
  LIVE_STREAMS: "/live-streams",
  LIVE_STREAM_DETAILS: (id: string = ":id") => `/live-streams/${id}`,
  PARTY_ROOMS: "/party-rooms",
  PARTY_ROOM_DETAILS: (id: string = ":id") => `/party-rooms/${id}`,
  GAMES: "/games",
  GAME_DETAILS: (id: string = ":id") => `/games/${id}`,

  // Financial Workflows
  DIAMOND_PACKAGES: "/diamond-packages",
  PUSH_NOTIFICATIONS: "/push-notifications",
  PUSH_CAMPAIGN_DETAILS: (id: string = ":id") => `/push-notifications/${id}`,
  GIFTS: "/gifts",
  GIFT_CATEGORY_DETAILS: (id: string = ":id") => `/gifts/categories/${id}`,
  BUY_REQUESTS: "/buy-requests",
  PAYMENT_METHODS: "/payment-methods",
  BUY_REQUEST_DETAILS: (id: string = ":id") => `/buy-requests/${id}`,
  WITHDRAWALS: "/withdrawals",
  WITHDRAWAL_DETAILS: (id: string = ":id") => `/withdrawals/${id}`,
  TRANSACTIONS: "/transactions",
  TRANSACTION_DETAILS: (id: string = ":id") => `/transactions/${id}`,

  // Safety & Moderation
  REPORTS: "/reports",
  MODERATION_REPORTS: "/moderation/reports",
  SAFETY_REPORTS: "/safety/reports",
  BANS: "/bans",
  SUSPENSIONS: "/suspensions",

  // Agency Specific Workflows
  HOST_MANAGEMENT: "/host-management",
  HOST_MANAGEMENT_DETAILS: (hostId: string = ":hostId") => `/host-management/${hostId}`,
  AGENCY_REQUESTS: "/agency-requests",
  EARNINGS_COMMISSIONS: "/earnings-commissions",
  DIAMONDS_SELL: "/diamonds-sell",
  AGENCY_SETTINGS: "/agency-settings",
  HELP_CENTER: "/help-center",
  TERMS_CONDITIONS: "/terms-conditions",

  // Operations & Support
  DISPUTES: "/disputes",
  DISPUTE_DETAILS: (id: string = ":id") => `/disputes/${id}`,
  SUPPORT_TICKETS: "/support-tickets",
  TICKET_DETAILS: (id: string = ":id") => `/support-tickets/${id}`,
  NOTIFICATIONS: "/notifications",
  AUDIT_LOGS: "/audit-logs",
  SYSTEM_LOGS: "/system-logs",
  ROLES_PERMISSIONS: "/roles-permissions",

  // Settings
  SETTINGS: "/settings",
  ACCOUNT_SETTINGS: "/account-settings",
  SECURITY_SETTINGS: "/security-settings",
  PROFILE_SETTINGS: "/profile-settings",
  SYSTEM_CONFIGURATION: "/system-configuration",

  // Errors
  FORBIDDEN: "/403",
  NOT_FOUND: "/404",
} as const;
