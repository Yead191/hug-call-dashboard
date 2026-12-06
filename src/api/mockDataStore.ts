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

  // Auth login/profile are handled by the backend. Remaining auth helpers are mockable.
  // Auth Forgot Password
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

  // 4. Users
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
