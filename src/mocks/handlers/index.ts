import { http, HttpResponse, delay } from "msw";
import { DEMO_USERS } from "../data/mockUsers";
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
} from "../data/mockEntities";
import { authStorage } from "@/services/auth/auth-storage";

// In-memory mutable states during session
const users = [...INITIAL_USERS];
const withdrawals = [...INITIAL_WITHDRAWALS];
const buyRequests = [...INITIAL_BUY_REQUESTS];
const reports = [...INITIAL_REPORTS];
const liveStreams = [...INITIAL_LIVE_STREAMS];
const diamondPackages = [...INITIAL_DIAMOND_PACKAGES];
let notifications = [...INITIAL_NOTIFICATIONS];

function paginate<T>(items: T[], page = 1, limit = 10) {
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

export const handlers = [
  // ---------------- AUTH HANDLERS ----------------
  http.post("/api/v1/auth/login", async ({ request }) => {
    await delay(200);
    const body = (await request.json()) as { email?: string; password?: string };
    const { email, password } = body;

    if (!email || !password) {
      return HttpResponse.json(
        { success: false, message: "Email and password are required." },
        { status: 400 }
      );
    }

    const demoUser = DEMO_USERS[email.toLowerCase()];
    if (!demoUser || demoUser.passwordHash !== password) {
      return HttpResponse.json(
        { success: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const { passwordHash: _, ...safeUser } = demoUser;
    authStorage.setStoredRole(safeUser.role);

    return HttpResponse.json({
      success: true,
      message: "Login successful.",
      data: {
        user: safeUser,
        token: `mock-jwt-token-for-${safeUser.role.toLowerCase()}`,
      },
    });
  }),

  http.get("/api/v1/auth/me", async () => {
    await delay(150);
    const storedRole = authStorage.getStoredRole();
    if (!storedRole) {
      return HttpResponse.json(
        { success: false, message: "Unauthenticated" },
        { status: 401 }
      );
    }

    const user = Object.values(DEMO_USERS).find((u) => u.role === storedRole);
    if (!user) {
      return HttpResponse.json(
        { success: false, message: "User not found" },
        { status: 401 }
      );
    }

    const { passwordHash: _, ...safeUser } = user;
    return HttpResponse.json({
      success: true,
      data: safeUser,
    });
  }),

  http.post("/api/v1/auth/logout", async () => {
    await delay(100);
    authStorage.clear();
    return HttpResponse.json({
      success: true,
      message: "Logged out successfully.",
      data: null,
    });
  }),

  http.post("/api/v1/auth/forgot-password", async () => {
    await delay(200);
    return HttpResponse.json({
      success: true,
      message: "If the email is registered, password reset instructions have been dispatched.",
      data: null,
    });
  }),

  http.post("/api/v1/auth/reset-password", async () => {
    await delay(200);
    return HttpResponse.json({
      success: true,
      message: "Password updated successfully. You may now log in.",
      data: null,
    });
  }),

  http.post("/api/v1/auth/verify-otp", async () => {
    await delay(200);
    return HttpResponse.json({
      success: true,
      message: "OTP verified successfully.",
      data: null,
    });
  }),

  // ---------------- USERS & HOSTS ----------------
  http.get("/api/v1/users", async ({ request }) => {
    await delay(150);
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1", 10);
    const limit = parseInt(url.searchParams.get("limit") || "10", 10);
    const search = url.searchParams.get("search")?.toLowerCase() || "";
    const status = url.searchParams.get("status");
    const role = url.searchParams.get("role");
    const agencyId = url.searchParams.get("agencyId");

    let filtered = [...users];

    if (search) {
      filtered = filtered.filter(
        (u) =>
          u.fullName.toLowerCase().includes(search) ||
          u.username.toLowerCase().includes(search) ||
          u.email.toLowerCase().includes(search) ||
          u.hugCallId.toLowerCase().includes(search)
      );
    }

    if (status && status !== "ALL") {
      filtered = filtered.filter((u) => u.status === status);
    }

    if (role && role !== "ALL") {
      filtered = filtered.filter((u) => u.role === role);
    }

    if (agencyId) {
      filtered = filtered.filter((u) => u.agencyId === agencyId);
    }

    const { data, meta } = paginate(filtered, page, limit);

    return HttpResponse.json({
      success: true,
      data,
      meta,
    });
  }),

  http.get("/api/v1/users/:id", async ({ params }) => {
    await delay(100);
    const user = users.find((u) => u.id === params.id);
    if (!user) {
      return HttpResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }
    return HttpResponse.json({ success: true, data: user });
  }),

  http.post("/api/v1/users/:id/ban", async ({ params }) => {
    await delay(150);
    const index = users.findIndex((u) => u.id === params.id);
    if (index === -1) {
      return HttpResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }
    users[index] = { ...users[index], status: "BANNED" };
    return HttpResponse.json({
      success: true,
      message: "User account banned successfully.",
      data: users[index],
    });
  }),

  http.post("/api/v1/users/:id/suspend", async ({ params }) => {
    await delay(150);
    const index = users.findIndex((u) => u.id === params.id);
    if (index === -1) {
      return HttpResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }
    users[index] = { ...users[index], status: "SUSPENDED" };
    return HttpResponse.json({
      success: true,
      message: "User account suspended.",
      data: users[index],
    });
  }),

  // ---------------- AGENCIES ----------------
  http.get("/api/v1/agencies", async ({ request }) => {
    await delay(150);
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1", 10);
    const limit = parseInt(url.searchParams.get("limit") || "10", 10);
    const search = url.searchParams.get("search")?.toLowerCase() || "";

    let filtered = [...INITIAL_AGENCIES];
    if (search) {
      filtered = filtered.filter(
        (a) =>
          a.name.toLowerCase().includes(search) ||
          a.code.toLowerCase().includes(search) ||
          a.managerName.toLowerCase().includes(search)
      );
    }

    const { data, meta } = paginate(filtered, page, limit);
    return HttpResponse.json({ success: true, data, meta });
  }),

  // ---------------- WITHDRAWALS ----------------
  http.get("/api/v1/withdrawals", async ({ request }) => {
    await delay(150);
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1", 10);
    const limit = parseInt(url.searchParams.get("limit") || "10", 10);
    const search = url.searchParams.get("search")?.toLowerCase() || "";
    const status = url.searchParams.get("status");

    let filtered = [...withdrawals];

    if (search) {
      filtered = filtered.filter(
        (w) =>
          w.reference.toLowerCase().includes(search) ||
          w.userName.toLowerCase().includes(search) ||
          w.accountDetails.toLowerCase().includes(search)
      );
    }

    if (status && status !== "ALL") {
      filtered = filtered.filter((w) => w.status === status);
    }

    const { data, meta } = paginate(filtered, page, limit);
    return HttpResponse.json({ success: true, data, meta });
  }),

  http.post("/api/v1/withdrawals/:id/approve", async ({ params }) => {
    await delay(200);
    const index = withdrawals.findIndex((w) => w.id === params.id);
    if (index === -1) {
      return HttpResponse.json({ success: false, message: "Withdrawal not found" }, { status: 404 });
    }
    withdrawals[index] = {
      ...withdrawals[index],
      status: "APPROVED",
      reviewedAt: new Date().toISOString(),
      reviewedBy: "Authorized Officer",
    };
    return HttpResponse.json({
      success: true,
      message: "Withdrawal request approved successfully.",
      data: withdrawals[index],
    });
  }),

  http.post("/api/v1/withdrawals/:id/reject", async ({ params }) => {
    await delay(200);
    const index = withdrawals.findIndex((w) => w.id === params.id);
    if (index === -1) {
      return HttpResponse.json({ success: false, message: "Withdrawal not found" }, { status: 404 });
    }
    withdrawals[index] = {
      ...withdrawals[index],
      status: "REJECTED",
      reviewedAt: new Date().toISOString(),
      reviewedBy: "Authorized Officer",
    };
    return HttpResponse.json({
      success: true,
      message: "Withdrawal request rejected.",
      data: withdrawals[index],
    });
  }),

  // ---------------- BUY REQUESTS ----------------
  http.get("/api/v1/buy-requests", async ({ request }) => {
    await delay(150);
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1", 10);
    const limit = parseInt(url.searchParams.get("limit") || "10", 10);
    const search = url.searchParams.get("search")?.toLowerCase() || "";
    const status = url.searchParams.get("status");

    let filtered = [...buyRequests];
    if (search) {
      filtered = filtered.filter(
        (b) =>
          b.reference.toLowerCase().includes(search) ||
          b.userName.toLowerCase().includes(search) ||
          b.packageName.toLowerCase().includes(search)
      );
    }
    if (status && status !== "ALL") {
      filtered = filtered.filter((b) => b.status === status);
    }

    const { data, meta } = paginate(filtered, page, limit);
    return HttpResponse.json({ success: true, data, meta });
  }),

  http.post("/api/v1/buy-requests/:id/approve", async ({ params }) => {
    await delay(200);
    const index = buyRequests.findIndex((b) => b.id === params.id);
    if (index === -1) {
      return HttpResponse.json({ success: false, message: "Request not found" }, { status: 404 });
    }
    buyRequests[index] = {
      ...buyRequests[index],
      status: "APPROVED",
      reviewedAt: new Date().toISOString(),
    };
    return HttpResponse.json({
      success: true,
      message: "Buy request approved. Diamonds credited to user balance.",
      data: buyRequests[index],
    });
  }),

  http.post("/api/v1/buy-requests/:id/reject", async ({ params }) => {
    await delay(200);
    const index = buyRequests.findIndex((b) => b.id === params.id);
    if (index === -1) {
      return HttpResponse.json({ success: false, message: "Request not found" }, { status: 404 });
    }
    buyRequests[index] = {
      ...buyRequests[index],
      status: "REJECTED",
      reviewedAt: new Date().toISOString(),
    };
    return HttpResponse.json({
      success: true,
      message: "Buy request rejected.",
      data: buyRequests[index],
    });
  }),

  // ---------------- REPORTS & MODERATION ----------------
  http.get("/api/v1/reports", async ({ request }) => {
    await delay(150);
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1", 10);
    const limit = parseInt(url.searchParams.get("limit") || "10", 10);
    const search = url.searchParams.get("search")?.toLowerCase() || "";
    const status = url.searchParams.get("status");

    let filtered = [...reports];
    if (search) {
      filtered = filtered.filter(
        (r) =>
          r.reference.toLowerCase().includes(search) ||
          r.reporterName.toLowerCase().includes(search) ||
          r.targetName.toLowerCase().includes(search)
      );
    }
    if (status && status !== "ALL") {
      filtered = filtered.filter((r) => r.status === status);
    }

    const { data, meta } = paginate(filtered, page, limit);
    return HttpResponse.json({ success: true, data, meta });
  }),

  http.post("/api/v1/reports/:id/resolve", async ({ params }) => {
    await delay(150);
    const index = reports.findIndex((r) => r.id === params.id);
    if (index === -1) {
      return HttpResponse.json({ success: false, message: "Report not found" }, { status: 404 });
    }
    reports[index] = { ...reports[index], status: "RESOLVED" };
    return HttpResponse.json({
      success: true,
      message: "Report marked as resolved.",
      data: reports[index],
    });
  }),

  // ---------------- LIVE STREAMS ----------------
  http.get("/api/v1/live-streams", async ({ request }) => {
    await delay(150);
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1", 10);
    const limit = parseInt(url.searchParams.get("limit") || "10", 10);
    const search = url.searchParams.get("search")?.toLowerCase() || "";

    let filtered = [...liveStreams];
    if (search) {
      filtered = filtered.filter(
        (s) =>
          s.title.toLowerCase().includes(search) ||
          s.streamerName.toLowerCase().includes(search) ||
          s.category.toLowerCase().includes(search)
      );
    }

    const { data, meta } = paginate(filtered, page, limit);
    return HttpResponse.json({ success: true, data, meta });
  }),

  http.post("/api/v1/live-streams/:id/terminate", async ({ params }) => {
    await delay(150);
    const index = liveStreams.findIndex((s) => s.id === params.id);
    if (index === -1) {
      return HttpResponse.json({ success: false, message: "Stream not found" }, { status: 404 });
    }
    liveStreams[index] = { ...liveStreams[index], status: "TERMINATED" };
    return HttpResponse.json({
      success: true,
      message: "Stream terminated by administrator.",
      data: liveStreams[index],
    });
  }),

  // ---------------- DIAMOND PACKAGES ----------------
  http.get("/api/v1/diamond-packages", async () => {
    await delay(150);
    return HttpResponse.json({
      success: true,
      data: diamondPackages,
    });
  }),

  // ---------------- AUDIT LOGS ----------------
  http.get("/api/v1/audit-logs", async ({ request }) => {
    await delay(150);
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1", 10);
    const limit = parseInt(url.searchParams.get("limit") || "10", 10);
    const search = url.searchParams.get("search")?.toLowerCase() || "";

    let filtered = [...INITIAL_AUDIT_LOGS];
    if (search) {
      filtered = filtered.filter(
        (a) =>
          a.summary.toLowerCase().includes(search) ||
          a.actorName.toLowerCase().includes(search) ||
          a.action.toLowerCase().includes(search)
      );
    }

    const { data, meta } = paginate(filtered, page, limit);
    return HttpResponse.json({ success: true, data, meta });
  }),

  // ---------------- NOTIFICATIONS ----------------
  http.get("/api/v1/notifications", async () => {
    await delay(100);
    return HttpResponse.json({
      success: true,
      data: notifications,
    });
  }),

  http.post("/api/v1/notifications/read-all", async () => {
    await delay(100);
    notifications = notifications.map((n) => ({ ...n, isRead: true }));
    return HttpResponse.json({
      success: true,
      message: "All notifications marked as read.",
      data: notifications,
    });
  }),

  // ---------------- DASHBOARD ANALYTICS ----------------
  http.get("/api/v1/dashboard/metrics", async ({ request }) => {
    await delay(150);
    const url = new URL(request.url);
    const role = url.searchParams.get("role") || "SUPER_ADMIN";

    if (role === "SUPER_ADMIN") {
      return HttpResponse.json({
        success: true,
        data: {
          totalUsers: 142580,
          activeUsers: 34120,
          totalHosts: 3840,
          activeStreams: 182,
          diamondSalesMinor: 48920000, // $489,200.00
          pendingWithdrawalsCount: withdrawals.filter((w) => w.status === "PENDING").length,
          pendingWithdrawalsAmountMinor: withdrawals
            .filter((w) => w.status === "PENDING")
            .reduce((acc, w) => acc + w.amountMinor, 0),
          pendingBuyRequestsCount: buyRequests.filter((b) => b.status === "PENDING").length,
          openReportsCount: reports.filter((r) => r.status === "OPEN").length,
        },
      });
    }

    if (role === "ADMIN") {
      return HttpResponse.json({
        success: true,
        data: {
          managedUsers: 142580,
          hostsAwaitingVerification: 18,
          activeStreams: 182,
          openModerationReports: reports.filter((r) => r.status === "OPEN").length,
          pendingReviews: 12,
          pendingBuyRequestsCount: buyRequests.filter((b) => b.status === "PENDING").length,
          activeBansCount: 42,
        },
      });
    }

    // AGENCY role
    return HttpResponse.json({
      success: true,
      data: {
        agencyHostsCount: 48,
        activeHosts: 14,
        agencyEarningsMinor: 14250000, // $142,500.00
        commissionSummaryMinor: 2137500, // $21,375.00
        diamondsSold: 4850000,
        pendingSettlementMinor: 890000,
        topHostName: "Maya Lin",
        topHostDiamonds: 310000,
      },
    });
  }),

  // ---------------- DASHBOARD CHARTS ----------------
  http.get("/api/v1/dashboard/charts", async () => {
    await delay(150);
    return HttpResponse.json({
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
    });
  }),

  // ---------------- SETTINGS ----------------
  http.get("/api/v1/settings", async () => {
    await delay(100);
    return HttpResponse.json({
      success: true,
      data: {
        platformName: "HugCall Live",
        maintenanceMode: false,
        minimumWithdrawalMinor: 5000, // $50.00
        platformCommissionRate: 20, // 20%
        registrationEnabled: true,
        streamAutoModeration: true,
        contactEmail: "ops@hugcall.com",
      },
    });
  }),

  http.put("/api/v1/settings", async ({ request }) => {
    await delay(200);
    const body = await request.json();
    return HttpResponse.json({
      success: true,
      message: "Platform settings saved successfully.",
      data: body,
    });
  }),
];
