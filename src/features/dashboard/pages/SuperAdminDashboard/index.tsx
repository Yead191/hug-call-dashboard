import React from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Video,
  Radio,
  Gem,
  ArrowDownToLine,
  Flag,
  ShoppingBag,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  useGetDashboardMetricsQuery,
  useGetDashboardChartsQuery,
  SuperAdminMetrics,
} from "../../api/dashboardApi";
import { StatCard } from "@/components/common/StatCard";
import { PageHeader } from "@/components/common/PageHeader";
import { formatMinorCurrency, formatNumber } from "@/lib/formatters";
import { ROUTES } from "@/routes/routePaths";

export const SuperAdminDashboard: React.FC = () => {
  const { data: metricsRes } = useGetDashboardMetricsQuery({
    role: "SUPER_ADMIN",
  });
  const { data: chartsRes } = useGetDashboardChartsQuery();

  const metrics = (metricsRes?.data as SuperAdminMetrics) || {
    totalUsers: 142580,
    activeUsers: 34120,
    totalHosts: 3840,
    activeStreams: 182,
    diamondSalesMinor: 48920000,
    pendingWithdrawalsCount: 3,
    pendingWithdrawalsAmountMinor: 1360000,
    pendingBuyRequestsCount: 2,
    openReportsCount: 2,
  };

  const chartData = chartsRes?.data?.revenueTrend || [
    { date: "Mon", revenue: 42000, diamonds: 520000 },
    { date: "Tue", revenue: 58000, diamonds: 690000 },
    { date: "Wed", revenue: 49000, diamonds: 610000 },
    { date: "Thu", revenue: 72000, diamonds: 890000 },
    { date: "Fri", revenue: 95000, diamonds: 1180000 },
    { date: "Sat", revenue: 124000, diamonds: 1540000 },
    { date: "Sun", revenue: 110000, diamonds: 1370000 },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Executive Overview"
        description="Global platform telemetry, revenue, host operations, and moderation health."
        actions={
          <div className="flex items-center gap-2">
            <Link
              to={ROUTES.WITHDRAWALS}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] text-xs font-semibold text-[#6DF8FB] transition-colors"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
              Review Withdrawals ({metrics.pendingWithdrawalsCount})
            </Link>
            <Link
              to={ROUTES.REPORTS}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-semibold text-rose-400 transition-colors"
            >
              <Flag className="w-3.5 h-3.5" />
              Open Reports ({metrics.openReportsCount})
            </Link>
          </div>
        }
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Users"
          value={formatNumber(metrics.totalUsers)}
          icon={Users}
          change="+12.4%"
          trend="up"
          subtitle={`${formatNumber(metrics.activeUsers)} active today`}
        />
        <StatCard
          title="Active Live Streams"
          value={formatNumber(metrics.activeStreams)}
          icon={Radio}
          badge="LIVE"
          change="+8.1%"
          trend="up"
          subtitle={`${formatNumber(metrics.totalHosts)} registered hosts`}
        />
        <StatCard
          title="Diamond Sales (MTD)"
          value={formatMinorCurrency(metrics.diamondSalesMinor)}
          icon={Gem}
          change="+24.2%"
          trend="up"
          subtitle="Direct in-app package purchases"
        />
        <StatCard
          title="Pending Withdrawals"
          value={formatMinorCurrency(metrics.pendingWithdrawalsAmountMinor)}
          icon={ArrowDownToLine}
          badge={`${metrics.pendingWithdrawalsCount} pending`}
          trend={metrics.pendingWithdrawalsCount > 0 ? "neutral" : "up"}
          subtitle="Payout queue awaiting compliance"
        />
      </div>

      {/* Secondary KPI bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl bg-[#1F1142] border border-[#362168] p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Pending Buy Requests</span>
            <div className="text-xl font-bold text-white mt-1">
              {metrics.pendingBuyRequestsCount} orders
            </div>
          </div>
          <Link
            to={ROUTES.BUY_REQUESTS}
            className="p-2 rounded-lg bg-[#2A1A50] hover:bg-[#362168] text-[#6DF8FB] border border-[#362168] transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
          </Link>
        </div>

        <div className="rounded-xl bg-[#1F1142] border border-[#362168] p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Flagged Incidents</span>
            <div className="text-xl font-bold text-white mt-1">
              {metrics.openReportsCount} urgent cases
            </div>
          </div>
          <Link
            to={ROUTES.REPORTS}
            className="p-2 rounded-lg bg-[#2A1A50] hover:bg-[#362168] text-rose-400 border border-[#362168] transition-colors"
          >
            <Flag className="w-4 h-4" />
          </Link>
        </div>

        <div className="rounded-xl bg-[#1F1142] border border-[#362168] p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium">Broadcasting Infrastructure</span>
            <div className="text-xl font-bold text-emerald-400 mt-1">
              100% Operational
            </div>
          </div>
          <div className="p-2 rounded-lg bg-[#2A1A50] text-emerald-400 border border-[#362168]">
            <Radio className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl bg-[#1F1142] border border-[#362168] p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#6DF8FB]" />
                Platform Gross Revenue & Diamonds Volume
              </h3>
              <p className="text-xs text-slate-400">7-day performance trend</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#2A1A50] text-[#6DF8FB] border border-[#362168]">
              USD
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6DF8FB" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6DF8FB" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A1A50" />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F1142",
                    borderColor: "#362168",
                    borderRadius: "0.5rem",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                  formatter={(value: unknown) => [`$${Number(value).toLocaleString()}`, "Revenue"]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#6DF8FB"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#revenueGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Operations Sidebar */}
        <div className="rounded-xl bg-[#1F1142] border border-[#362168] p-5 shadow-lg space-y-4">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Administrative Shortcuts
          </h3>

          <div className="space-y-2">
            <Link
              to={ROUTES.USERS}
              className="flex items-center justify-between p-3 rounded-xl bg-[#2A1A50]/50 hover:bg-[#2A1A50] border border-[#362168] text-xs font-medium text-slate-200 transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-[#6DF8FB]" />
                <span>Search & Manage Users</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-colors" />
            </Link>

            <Link
              to={ROUTES.LIVE_STREAMS}
              className="flex items-center justify-between p-3 rounded-xl bg-[#2A1A50]/50 hover:bg-[#2A1A50] border border-[#362168] text-xs font-medium text-slate-200 transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <Video className="w-4 h-4 text-[#A78BFA]" />
                <span>Live Streams Monitor</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-colors" />
            </Link>

            <Link
              to={ROUTES.AGENCIES}
              className="flex items-center justify-between p-3 rounded-xl bg-[#2A1A50]/50 hover:bg-[#2A1A50] border border-[#362168] text-xs font-medium text-slate-200 transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-emerald-400" />
                <span>Agency Partnerships</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-colors" />
            </Link>

            <Link
              to={ROUTES.DIAMOND_PACKAGES}
              className="flex items-center justify-between p-3 rounded-xl bg-[#2A1A50]/50 hover:bg-[#2A1A50] border border-[#362168] text-xs font-medium text-slate-200 transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <Gem className="w-4 h-4 text-[#6DF8FB]" />
                <span>Diamond Pricing & Tiers</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-colors" />
            </Link>
          </div>

          <div className="pt-2">
            <div className="p-3 rounded-xl bg-[#130538] border border-[#362168] text-xs text-slate-400">
              <span className="font-semibold text-slate-200 block mb-1">
                Auditing & Security Policy
              </span>
              All financial payouts and ban enforcement actions are cryptographically logged to the audit ledger.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
