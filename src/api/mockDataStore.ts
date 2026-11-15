import {
  INITIAL_USERS,
  INITIAL_AGENCIES,
  INITIAL_WITHDRAWALS,
  INITIAL_BUY_REQUESTS,
  INITIAL_REPORTS,
  INITIAL_LIVE_STREAMS,
  INITIAL_DIAMOND_PACKAGES,
  INITIAL_AUDIT_LOGS,
  INITIAL_NOTIFICATIONS,
  PlatformUserEntity,
  WithdrawalEntity,
  BuyRequestEntity,
  ReportEntity,
  LiveStreamEntity,
  DiamondPackageEntity,
  AuditLogEntity,
  NotificationEntity,
  AgencyEntity,
} from "@/mocks/data/mockEntities";
import { DEMO_USERS } from "@/mocks/data/mockUsers";
import { User } from "@/types/auth.types";

export interface MockStoreState {
  users: PlatformUserEntity[];
  agencies: AgencyEntity[];
  withdrawals: WithdrawalEntity[];
  buyRequests: BuyRequestEntity[];
  reports: ReportEntity[];
  liveStreams: LiveStreamEntity[];
  diamondPackages: DiamondPackageEntity[];
  auditLogs: AuditLogEntity[];
  notifications: NotificationEntity[];
  settings: {
    platformName: string;
    maintenanceMode: boolean;
    minimumWithdrawalMinor: number;
    platformCommissionRate: number;
    registrationEnabled: boolean;
    streamAutoModeration: boolean;
    contactEmail: string;
  };
}

export const mockStore: MockStoreState = {
  users: [...INITIAL_USERS],
  agencies: [...INITIAL_AGENCIES],
  withdrawals: [...INITIAL_WITHDRAWALS],
  buyRequests: [...INITIAL_BUY_REQUESTS],
  reports: [...INITIAL_REPORTS],
  liveStreams: [...INITIAL_LIVE_STREAMS],
  diamondPackages: [...INITIAL_DIAMOND_PACKAGES],
  auditLogs: [...INITIAL_AUDIT_LOGS],
  notifications: [...INITIAL_NOTIFICATIONS],
  settings: {
    platformName: "HugCall Live",
    maintenanceMode: false,
    minimumWithdrawalMinor: 5000,
    platformCommissionRate: 20,
    registrationEnabled: true,
    streamAutoModeration: true,
    contactEmail: "ops@hugcall.com",
  },
};

export function paginateArray<T>(items: T[], page = 1, limit = 10) {
  const total = items.length;
  const totalPages = Math.ceil(total / limit) || 1;
  const startIndex = (page - 1) * limit;
  const data = items.slice(startIndex, startIndex + limit);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}

export function handleMockRequest(
  url: string,
  method = "GET",
  body?: unknown,
  params?: unknown
): unknown {
  const cleanUrl = url.replace(/^\/api\/v1/, "").replace(/^\//, "");
  const recordBody = body as Record<string, unknown> | undefined;

  const getParam = (key: string): string => {
    if (params && typeof params === "object" && key in params) {
      const val = (params as Record<string, unknown>)[key];
      return val !== undefined && val !== null ? String(val) : "";
    }
    return "";
  };

  // 1. Auth Login
  if (cleanUrl === "auth/login" && method === "POST") {
    const email = typeof recordBody?.email === "string" ? recordBody.email.toLowerCase() : "";
    const demo = DEMO_USERS[email];
    if (demo) {
      const { passwordHash: _, ...safeUser } = demo;
      return {
        success: true,
        message: "Login successful",
        data: { user: safeUser, token: "mock-token" },
      };
    }
    const genericUser: User = {
      id: "usr-custom",
      fullName: "Platform Operator",
      email: typeof recordBody?.email === "string" ? recordBody.email : "operator@hugcall.com",
      role: "SUPER_ADMIN",
      status: "ACTIVE",
      createdAt: new Date().toISOString(),
    };
    return {
      success: true,
      message: "Login successful",
      data: { user: genericUser, token: "mock-token" },
    };
  }

  // 2. Auth Me
  if (cleanUrl === "auth/me") {
    const demo = DEMO_USERS["superadmin@hugcall.com"];
    const { passwordHash: _, ...safeUser } = demo;
    return { success: true, data: safeUser };
  }

  // 3. Auth Logout
  if (cleanUrl === "auth/logout") {
    return { success: true, data: null };
  }

  // 3a. Auth Forgot Password
  if (cleanUrl === "auth/forgot-password" && method === "POST") {
    return { success: true, message: "Security OTP code dispatched to email", data: null };
  }

  // 3b. Auth Verify OTP
  if (cleanUrl === "auth/verify-otp" && method === "POST") {
    return { success: true, message: "OTP code verified successfully", data: { resetToken: "mock-reset-token" } };
  }

  // 3c. Auth Reset Password
  if (cleanUrl === "auth/reset-password" && method === "POST") {
    return { success: true, message: "Password updated successfully", data: null };
  }

  // 4. Dashboard Metrics
  if (cleanUrl.startsWith("dashboard/metrics")) {
    const role = getParam("role") || "SUPER_ADMIN";
    if (role === "ADMIN") {
      return {
        success: true,
        data: {
          managedUsers: mockStore.users.length * 20000,
          hostsAwaitingVerification: 18,
          activeStreams: mockStore.liveStreams.filter((s) => s.status === "LIVE").length,
          openModerationReports: mockStore.reports.filter((r) => r.status === "OPEN").length,
          pendingReviews: 12,
          pendingBuyRequestsCount: mockStore.buyRequests.filter((b) => b.status === "PENDING").length,
          activeBansCount: 42,
        },
      };
    }
    if (role === "AGENCY") {
      return {
        success: true,
        data: {
          agencyHostsCount: 48,
          activeHosts: 14,
          agencyEarningsMinor: 14250000,
          commissionSummaryMinor: 2137500,
          diamondsSold: 4850000,
          pendingSettlementMinor: 890000,
          topHostName: "Maya Lin",
          topHostDiamonds: 310000,
        },
      };
    }
    // SUPER_ADMIN
    return {
      success: true,
      data: {
        totalUsers: 142580,
        activeUsers: 34120,
        totalHosts: 3840,
        activeStreams: mockStore.liveStreams.filter((s) => s.status === "LIVE").length,
        diamondSalesMinor: 48920000,
        pendingWithdrawalsCount: mockStore.withdrawals.filter((w) => w.status === "PENDING").length,
        pendingWithdrawalsAmountMinor: mockStore.withdrawals
          .filter((w) => w.status === "PENDING")
          .reduce((acc, w) => acc + w.amountMinor, 0),
        pendingBuyRequestsCount: mockStore.buyRequests.filter((b) => b.status === "PENDING").length,
        openReportsCount: mockStore.reports.filter((r) => r.status === "OPEN").length,
      },
    };
  }

  // 5. Dashboard Charts
  if (cleanUrl.startsWith("dashboard/charts")) {
    return {
      success: true,
      data: {
        revenueTrend: [
          { date: "Mon", revenue: 42000, diamonds: 520000 },
          { date: "Tue", revenue: 58000, diamonds: 690000 },
          { date: "Wed", revenue: 49000, diamonds: 610000 },
          { date: "Thu", revenue: 72000, diamonds: 890000 },
          { date: "Fri", revenue: 95000, diamonds: 1180000 },
          { date: "Sat", revenue: 124000, diamonds: 1540000 },
          { date: "Sun", revenue: 110000, diamonds: 1370000 },
        ],
        streamActivity: [
          { time: "00:00", streams: 85, viewers: 12400 },
          { time: "04:00", streams: 42, viewers: 6800 },
          { time: "08:00", streams: 98, viewers: 18900 },
          { time: "12:00", streams: 145, viewers: 32000 },
          { time: "16:00", streams: 168, viewers: 41200 },
          { time: "20:00", streams: 210, viewers: 58900 },
          { time: "23:00", streams: 195, viewers: 49000 },
        ],
      },
    };
  }

  // 6. Users
  if (cleanUrl === "users" && method === "GET") {
    const page = Number(getParam("page")) || 1;
    const limit = Number(getParam("limit")) || 10;
    const search = getParam("search").toLowerCase();
    const status = getParam("status");
    const role = getParam("role");

    let filtered = [...mockStore.users];
    if (search) {
      filtered = filtered.filter(
        (u) =>
          u.fullName.toLowerCase().includes(search) ||
          u.username.toLowerCase().includes(search) ||
          u.hugCallId.toLowerCase().includes(search)
      );
    }
    if (status && status !== "ALL") {
      filtered = filtered.filter((u) => u.status === status);
    }
    if (role && role !== "ALL") {
      filtered = filtered.filter((u) => u.role === role);
    }

    const { data, meta } = paginateArray(filtered, page, limit);
    return { success: true, data, meta };
  }

  // Users Ban
  if (cleanUrl.match(/^users\/.*\/ban$/)) {
    const id = cleanUrl.split("/")[1];
    const index = mockStore.users.findIndex((u) => u.id === id);
    if (index !== -1) {
      mockStore.users[index] = { ...mockStore.users[index], status: "BANNED" };
      return { success: true, data: mockStore.users[index] };
    }
  }

  // Users Suspend
  if (cleanUrl.match(/^users\/.*\/suspend$/)) {
    const id = cleanUrl.split("/")[1];
    const index = mockStore.users.findIndex((u) => u.id === id);
    if (index !== -1) {
      mockStore.users[index] = { ...mockStore.users[index], status: "SUSPENDED" };
      return { success: true, data: mockStore.users[index] };
    }
  }

  // 7. Withdrawals
  if (cleanUrl === "withdrawals" && method === "GET") {
    const page = Number(getParam("page")) || 1;
    const limit = Number(getParam("limit")) || 10;
    const search = getParam("search").toLowerCase();
    const status = getParam("status");

    let filtered = [...mockStore.withdrawals];
    if (search) {
      filtered = filtered.filter(
        (w) =>
          w.reference.toLowerCase().includes(search) ||
          w.userName.toLowerCase().includes(search)
      );
    }
    if (status && status !== "ALL") {
      filtered = filtered.filter((w) => w.status === status);
    }

    const { data, meta } = paginateArray(filtered, page, limit);
    return { success: true, data, meta };
  }

  // Withdrawals Approve
  if (cleanUrl.match(/^withdrawals\/.*\/approve$/)) {
    const id = cleanUrl.split("/")[1];
    const index = mockStore.withdrawals.findIndex((w) => w.id === id);
    if (index !== -1) {
      mockStore.withdrawals[index] = {
        ...mockStore.withdrawals[index],
        status: "APPROVED",
        reviewedBy: "Authorized Officer",
      };
      return { success: true, data: mockStore.withdrawals[index] };
    }
  }

  // Withdrawals Reject
  if (cleanUrl.match(/^withdrawals\/.*\/reject$/)) {
    const id = cleanUrl.split("/")[1];
    const index = mockStore.withdrawals.findIndex((w) => w.id === id);
    if (index !== -1) {
      mockStore.withdrawals[index] = {
        ...mockStore.withdrawals[index],
        status: "REJECTED",
        reviewedBy: "Authorized Officer",
      };
      return { success: true, data: mockStore.withdrawals[index] };
    }
  }

  // 8. Buy Requests
  if (cleanUrl === "buy-requests" && method === "GET") {
    const page = Number(getParam("page")) || 1;
    const limit = Number(getParam("limit")) || 10;
    const search = getParam("search").toLowerCase();
    const status = getParam("status");

    let filtered = [...mockStore.buyRequests];
    if (search) {
      filtered = filtered.filter(
        (b) =>
          b.reference.toLowerCase().includes(search) ||
          b.userName.toLowerCase().includes(search)
      );
    }
    if (status && status !== "ALL") {
      filtered = filtered.filter((b) => b.status === status);
    }

    const { data, meta } = paginateArray(filtered, page, limit);
    return { success: true, data, meta };
  }

  // Buy Requests Approve
  if (cleanUrl.match(/^buy-requests\/.*\/approve$/)) {
    const id = cleanUrl.split("/")[1];
    const index = mockStore.buyRequests.findIndex((b) => b.id === id);
    if (index !== -1) {
      mockStore.buyRequests[index] = { ...mockStore.buyRequests[index], status: "APPROVED" };
      return { success: true, data: mockStore.buyRequests[index] };
    }
  }

  // Buy Requests Reject
  if (cleanUrl.match(/^buy-requests\/.*\/reject$/)) {
    const id = cleanUrl.split("/")[1];
    const index = mockStore.buyRequests.findIndex((b) => b.id === id);
    if (index !== -1) {
      mockStore.buyRequests[index] = { ...mockStore.buyRequests[index], status: "REJECTED" };
      return { success: true, data: mockStore.buyRequests[index] };
    }
  }

  // 9. Reports
  if (cleanUrl === "reports" && method === "GET") {
    const page = Number(getParam("page")) || 1;
    const limit = Number(getParam("limit")) || 10;
    const search = getParam("search").toLowerCase();
    const status = getParam("status");

    let filtered = [...mockStore.reports];
    if (search) {
      filtered = filtered.filter(
        (r) =>
          r.reference.toLowerCase().includes(search) ||
          r.targetName.toLowerCase().includes(search)
      );
    }
    if (status && status !== "ALL") {
      filtered = filtered.filter((r) => r.status === status);
    }

    const { data, meta } = paginateArray(filtered, page, limit);
    return { success: true, data, meta };
  }

  // Reports Resolve
  if (cleanUrl.match(/^reports\/.*\/resolve$/)) {
    const id = cleanUrl.split("/")[1];
    const index = mockStore.reports.findIndex((r) => r.id === id);
    if (index !== -1) {
      mockStore.reports[index] = { ...mockStore.reports[index], status: "RESOLVED" };
      return { success: true, data: mockStore.reports[index] };
    }
  }

  // 10. Live Streams
  if (cleanUrl === "live-streams" && method === "GET") {
    const page = Number(getParam("page")) || 1;
    const limit = Number(getParam("limit")) || 10;
    const search = getParam("search").toLowerCase();

    let filtered = [...mockStore.liveStreams];
    if (search) {
      filtered = filtered.filter(
        (s) =>
          s.title.toLowerCase().includes(search) ||
          s.streamerName.toLowerCase().includes(search)
      );
    }
    const { data, meta } = paginateArray(filtered, page, limit);
    return { success: true, data, meta };
  }

  // Live Streams Terminate
  if (cleanUrl.match(/^live-streams\/.*\/terminate$/)) {
    const id = cleanUrl.split("/")[1];
    const index = mockStore.liveStreams.findIndex((s) => s.id === id);
    if (index !== -1) {
      mockStore.liveStreams[index] = { ...mockStore.liveStreams[index], status: "TERMINATED" };
      return { success: true, data: mockStore.liveStreams[index] };
    }
  }

  // 11. Agencies
  if (cleanUrl === "agencies" && method === "GET") {
    const page = Number(getParam("page")) || 1;
    const limit = Number(getParam("limit")) || 10;
    const { data, meta } = paginateArray(mockStore.agencies, page, limit);
    return { success: true, data, meta };
  }

  // 12. Diamond Packages
  if (cleanUrl === "diamond-packages") {
    return { success: true, data: mockStore.diamondPackages };
  }

  // 13. Audit Logs
  if (cleanUrl === "audit-logs") {
    const page = Number(getParam("page")) || 1;
    const limit = Number(getParam("limit")) || 10;
    const { data, meta } = paginateArray(mockStore.auditLogs, page, limit);
    return { success: true, data, meta };
  }

  // 14. Notifications
  if (cleanUrl === "notifications") {
    return { success: true, data: mockStore.notifications };
  }
  if (cleanUrl === "notifications/read-all") {
    mockStore.notifications = mockStore.notifications.map((n) => ({ ...n, isRead: true }));
    return { success: true, data: mockStore.notifications };
  }

  // 15. Settings
  if (cleanUrl === "settings") {
    if (method === "PUT" && recordBody) {
      mockStore.settings = { ...mockStore.settings, ...recordBody } as typeof mockStore.settings;
      return { success: true, data: mockStore.settings };
    }
    return { success: true, data: mockStore.settings };
  }

  // Fallback for any other endpoint
  return { success: true, data: [] };
}
