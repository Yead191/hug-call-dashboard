import React from "react";
import { Link } from "react-router-dom";
import {
  Users,
  UserCheck,
  Radio,
  Flag,
  ShoppingBag,
  Ban,
  ArrowRight,
  Shield,
} from "lucide-react";
import {
  useGetDashboardMetricsQuery,
  AdminMetrics,
} from "@/api";
import { StatCard } from "@/components/common/StatCard";
import { PageHeader } from "@/components/common/PageHeader";
import { ROUTES } from "@/routes/routePaths";
import { useAuth } from "@/hooks/useAuth";

export const AdminDashboard: React.FC = () => {
  const { hasPermission } = useAuth();
  const { data: metricsRes } = useGetDashboardMetricsQuery({
    role: "ADMIN",
  });

  const metrics = (metricsRes?.data as AdminMetrics) || {
    managedUsers: 142580,
    hostsAwaitingVerification: 18,
    activeStreams: 182,
    openModerationReports: 2,
    pendingReviews: 12,
    pendingBuyRequestsCount: 2,
    activeBansCount: 42,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations Control Desk"
        description="Day-to-day community safety, identity verification, stream moderation, and user assistance."
        actions={
          <div className="flex items-center gap-2">
            {hasPermission("verification:view") && (
              <Link
                to={ROUTES.VERIFICATION}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] text-xs font-semibold text-[#6DF8FB] transition-colors"
              >
                <UserCheck className="w-3.5 h-3.5" />
                Verification Queue ({metrics.hostsAwaitingVerification})
              </Link>
            )}
            {hasPermission("reports:view") && (
              <Link
                to={ROUTES.REPORTS}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-semibold text-rose-400 transition-colors"
              >
                <Flag className="w-3.5 h-3.5" />
                Reports ({metrics.openModerationReports})
              </Link>
            )}
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Hosts Awaiting Verification"
          value={metrics.hostsAwaitingVerification}
          icon={UserCheck}
          badge="ACTION REQUIRED"
          trend="neutral"
          subtitle="ID documents pending review"
        />
        <StatCard
          title="Open Moderation Reports"
          value={metrics.openModerationReports}
          icon={Flag}
          badge="URGENT"
          trend="down"
          subtitle="User & stream flags"
        />
        <StatCard
          title="Active Live Streams"
          value={metrics.activeStreams}
          icon={Radio}
          badge="MONITORED"
          subtitle="Currently broadcasting"
        />
        <StatCard
          title="Enforced Account Bans"
          value={metrics.activeBansCount}
          icon={Ban}
          subtitle="Policy violations"
        />
      </div>

      {/* Operations Action Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="rounded-xl bg-[#1F1142] border border-[#362168] p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#2A1A50] text-[#6DF8FB] border border-[#362168]">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Safety & Compliance</h3>
              <p className="text-xs text-slate-400">Content moderation workflows</p>
            </div>
          </div>
          <div className="space-y-2">
            {hasPermission("reports:view") && (
              <Link
                to={ROUTES.REPORTS}
                className="flex items-center justify-between p-2.5 rounded-lg bg-[#2A1A50]/50 hover:bg-[#2A1A50] border border-[#362168] text-xs text-slate-200 transition-colors"
              >
                <span>Report queue</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            )}
            {hasPermission("bans:view") && (
              <Link
                to={ROUTES.BANS}
                className="flex items-center justify-between p-2.5 rounded-lg bg-[#2A1A50]/50 hover:bg-[#2A1A50] border border-[#362168] text-xs text-slate-200 transition-colors"
              >
                <span>Bans and suspensions</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            )}
          </div>
        </div>

        {(hasPermission("verification:view") || hasPermission("hosts:view")) && (
        <div className="rounded-xl bg-[#1F1142] border border-[#362168] p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#2A1A50] text-[#A78BFA] border border-[#362168]">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Creator Verification</h3>
              <p className="text-xs text-slate-400">Host identity verification pipeline</p>
            </div>
          </div>
          <div className="space-y-2">
            {hasPermission("verification:view") && (
              <Link
                to={ROUTES.VERIFICATION}
                className="flex items-center justify-between p-2.5 rounded-lg bg-[#2A1A50]/50 hover:bg-[#2A1A50] border border-[#362168] text-xs text-slate-200 transition-colors"
              >
                <span>Verification queue</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            )}
            {hasPermission("hosts:view") && (
              <Link
                to={ROUTES.HOSTS}
                className="flex items-center justify-between p-2.5 rounded-lg bg-[#2A1A50]/50 hover:bg-[#2A1A50] border border-[#362168] text-xs text-slate-200 transition-colors"
              >
                <span>Hosts</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            )}
          </div>
        </div>
        )}

        <div className="rounded-xl bg-[#1F1142] border border-[#362168] p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#2A1A50] text-emerald-400 border border-[#362168]">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Order Requests</h3>
              <p className="text-xs text-slate-400">Manual diamond orders inspection</p>
            </div>
          </div>
          <div className="space-y-2">
            {hasPermission("buy_requests:view") && (
              <Link
                to={ROUTES.BUY_REQUESTS}
                className="flex items-center justify-between p-2.5 rounded-lg bg-[#2A1A50]/50 hover:bg-[#2A1A50] border border-[#362168] text-xs text-slate-200 transition-colors"
              >
                <span>Buy requests</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            )}
            {hasPermission("live_streams:view") && (
              <Link
                to={ROUTES.LIVE_STREAMS}
                className="flex items-center justify-between p-2.5 rounded-lg bg-[#2A1A50]/50 hover:bg-[#2A1A50] border border-[#362168] text-xs text-slate-200 transition-colors"
              >
                <span>Live streams</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
