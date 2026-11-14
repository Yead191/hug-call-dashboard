import React from "react";
import { Link } from "react-router-dom";
import {
  Video,
  Gem,
  BadgeDollarSign,
  ArrowDownToLine,
  TrendingUp,
  Award,
  HelpCircle,
} from "lucide-react";
import {
  useGetDashboardMetricsQuery,
  AgencyMetrics,
} from "../../api/dashboardApi";
import { useAuth } from "@/hooks/useAuth";
import { StatCard } from "@/components/common/StatCard";
import { PageHeader } from "@/components/common/PageHeader";
import { formatMinorCurrency, formatDiamonds } from "@/lib/formatters";
import { ROUTES } from "@/routes/routePaths";

export const AgencyDashboard: React.FC = () => {
  const { user } = useAuth();
  const { data: metricsRes } = useGetDashboardMetricsQuery({
    role: "AGENCY",
    agencyId: user?.agencyId,
  });

  const metrics = (metricsRes?.data as AgencyMetrics) || {
    agencyHostsCount: 48,
    activeHosts: 14,
    agencyEarningsMinor: 14250000,
    commissionSummaryMinor: 2137500,
    diamondsSold: 4850000,
    pendingSettlementMinor: 890000,
    topHostName: "Maya Lin",
    topHostDiamonds: 310000,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Agency Portal: ${user?.agencyName || "Talent Operations"}`}
        description="Monitor your contracted talent roster, commission revenues, diamond allocations, and payout settlements."
        actions={
          <div className="flex items-center gap-2">
            <Link
              to={ROUTES.HOST_MANAGEMENT}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] text-xs font-semibold text-[#6DF8FB] transition-colors"
            >
              <Video className="w-3.5 h-3.5" />
              Manage Agency Hosts ({metrics.agencyHostsCount})
            </Link>
            <Link
              to={ROUTES.DIAMONDS_SELL}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#6DF8FB]/10 hover:bg-[#6DF8FB]/20 border border-[#6DF8FB]/30 text-xs font-semibold text-[#6DF8FB] transition-colors"
            >
              <Gem className="w-3.5 h-3.5" />
              Sell Diamonds
            </Link>
          </div>
        }
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Roster Hosts"
          value={metrics.agencyHostsCount}
          icon={Video}
          badge={`${metrics.activeHosts} streaming`}
          subtitle="Signed talent in your agency"
        />
        <StatCard
          title="Gross Agency Commission"
          value={formatMinorCurrency(metrics.commissionSummaryMinor)}
          icon={BadgeDollarSign}
          change="+18.5%"
          trend="up"
          subtitle="Monthly net commission earned"
        />
        <StatCard
          title="Diamonds Distributed"
          value={formatDiamonds(metrics.diamondsSold)}
          icon={Gem}
          change="+11.2%"
          trend="up"
          subtitle="Direct sales to agency creators"
        />
        <StatCard
          title="Pending Settlement"
          value={formatMinorCurrency(metrics.pendingSettlementMinor)}
          icon={ArrowDownToLine}
          badge="IN PROCESSING"
          trend="neutral"
          subtitle="Awaiting automated payout clearance"
        />
      </div>

      {/* Performance & Top Performer Highlight */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl bg-[#1F1142] border border-[#362168] p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#6DF8FB]" />
                Agency Performance & Revenue Contract
              </h3>
              <p className="text-xs text-slate-400">
                Official agency agreement terms and commission tiers
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              Active Contract (15%)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-[#130538] border border-[#362168]">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">
                Creator Total Earnings
              </span>
              <div className="text-lg font-bold text-white mt-1">
                {formatMinorCurrency(metrics.agencyEarningsMinor)}
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">Roster total earnings</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#130538] border border-[#362168]">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">
                Settlement Schedule
              </span>
              <div className="text-lg font-bold text-[#6DF8FB] mt-1">
                Bi-Weekly (15th & 30th)
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">Direct ACH / Wire</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#130538] border border-[#362168]">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">
                Account Health
              </span>
              <div className="text-lg font-bold text-emerald-400 mt-1">
                Tier 1 Verified
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">0 policy strikes</p>
            </div>
          </div>
        </div>

        {/* Top Performer Card */}
        <div className="rounded-xl bg-[#1F1142] border border-[#362168] p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Award className="w-5 h-5 text-[#F59E0B]" />
              <h3 className="text-sm font-bold text-white">Top Creator of the Month</h3>
            </div>

            <div className="p-4 rounded-xl bg-[#2A1A50] border border-[#362168] space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#1F1142] border-2 border-[#6DF8FB] flex items-center justify-center text-sm font-bold text-white">
                  ML
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{metrics.topHostName}</h4>
                  <p className="text-xs text-[#6DF8FB] font-medium">Dance & Entertainment</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-[#362168]">
                <span className="text-slate-400">Monthly Volume:</span>
                <span className="font-bold text-white">
                  {formatDiamonds(metrics.topHostDiamonds)}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <Link
              to={ROUTES.HELP_CENTER}
              className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] text-xs font-semibold text-slate-300 hover:text-white transition-colors"
            >
              <HelpCircle className="w-4 h-4 text-[#6DF8FB]" />
              Contact Dedicated Agency Manager
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgencyDashboard;
