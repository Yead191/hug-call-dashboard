import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  TrendingUp,
  Wallet,
  PhoneCall,
  Users,
  Clock,
  Building2,
  Calendar,
  MapPin,
  ExternalLink,
  ShieldCheck,
  Flag,
} from "lucide-react";
import { HostEntity } from "@/features/shared/types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatDate } from "@/lib/date";

interface HostOverviewTabProps {
  host: HostEntity;
  onViewCalls: () => void;
  onViewReports: () => void;
  onReassignAgency: () => void;
}

export const HostOverviewTab: React.FC<HostOverviewTabProps> = ({
  host,
  onViewCalls,
  onViewReports,
  onReassignAgency,
}) => {
  const navigate = useNavigate();

  const age = useMemo(() => {
    if (!host.dateOfBirth) return null;
    // eslint-disable-next-line react-hooks/purity
    const diff = Date.now() - new Date(host.dateOfBirth).getTime();
    return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
  }, [host.dateOfBirth]);
  const isUnderage = age !== null && age < 18;

  const stats = [
    {
      title: "Lifetime Earnings",
      amount: host.totalEarningDiamonds,
      icon: TrendingUp,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/20",
      hint: "All streaming & call earnings",
    },
    {
      title: "Available Diamond Balance",
      amount: host.availableBalanceDiamonds,
      icon: Wallet,
      color: "text-[#6DF8FB]",
      bg: "bg-[#6DF8FB]/10 border-[#6DF8FB]/20",
      hint: "Ready for withdrawal payout",
    },
    {
      title: "Completed Calls",
      count: host.receivedCallsCount,
      icon: PhoneCall,
      color: "text-blue-400",
      bg: "bg-blue-500/10 border-blue-500/20",
      hint: "Direct caller connections",
      onClick: onViewCalls,
    },
    {
      title: "Live Broadcast Hours",
      count: `${host.liveHours}h`,
      icon: Clock,
      color: "text-purple-400",
      bg: "bg-purple-500/10 border-purple-500/20",
      hint: `${host.totalStreams} total stream sessions`,
    },
    {
      title: "Followers Count",
      count: host.followersCount.toLocaleString(),
      icon: Users,
      color: "text-pink-400",
      bg: "bg-pink-500/10 border-pink-500/20",
      hint: "Registered platform fans",
    },
    {
      title: "Moderation Reports",
      count: host.receivedReportsCount,
      icon: Flag,
      color: host.receivedReportsCount > 0 ? "text-rose-400" : "text-slate-400",
      bg: host.receivedReportsCount > 0 ? "bg-rose-500/10 border-rose-500/20" : "bg-slate-500/10 border-slate-500/20",
      hint: "Policy incident flags",
      onClick: onViewReports,
    },
  ];

  return (
    <div className="space-y-6">
      {/* 6 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              onClick={stat.onClick}
              className={`rounded-2xl bg-[#1F1142] border border-[#362168] p-5 shadow-lg transition-all ${
                stat.onClick ? "hover:border-[#6DF8FB]/50 cursor-pointer" : ""
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-400">{stat.title}</span>
                <div className={`w-9 h-9 rounded-xl ${stat.bg} border flex items-center justify-center shrink-0`}>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>

              <div className="flex items-baseline gap-2 mb-1.5">
                {stat.amount !== undefined ? (
                  <DiamondAmount amount={stat.amount} size="lg" className="font-bold text-white text-xl" />
                ) : (
                  <span className="text-2xl font-bold text-white tracking-tight">{stat.count}</span>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>{stat.hint}</span>
                {stat.onClick && (
                  <span className="text-[#6DF8FB] inline-flex items-center gap-0.5 font-bold">
                    View <ExternalLink className="w-2.5 h-2.5" />
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Profile & Agency Information Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Creator Info Card */}
        <div className="lg:col-span-2 rounded-2xl bg-[#1F1142] border border-[#362168] p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#362168]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#6DF8FB]" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Host Demographics & Record
              </h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">ID: {host.id}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-slate-400">Full Legal Name</span>
              <p className="font-bold text-white text-sm">{host.fullName}</p>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400">Creator Identifier Code</span>
              <p className="font-mono text-[#6DF8FB] text-sm font-bold">{host.hostCode}</p>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400">Platform Handle</span>
              <p className="font-mono text-[#A78BFA] text-sm">@{host.username}</p>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400">Country of Residence</span>
              <p className="font-medium text-slate-200 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {host.country}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400">Date of Birth & Age</span>
              <p className="font-medium text-slate-200 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {host.dateOfBirth ? formatDate(host.dateOfBirth) : "Not Provided"}
                {age !== null && (
                  <span className={`font-bold ml-1 ${isUnderage ? "text-rose-400" : "text-emerald-400"}`}>
                    ({age} yrs - {isUnderage ? "Underage < 18" : "18+ Eligible"})
                  </span>
                )}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400">Broadcast Tier / Level</span>
              <p className="font-bold text-[#A78BFA]">Tier {host.level} Creator</p>
            </div>
          </div>
        </div>

        {/* Affiliation / Agency Terms Card */}
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-[#362168]">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-pink-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Organization Affiliation
                </h3>
              </div>
            </div>

            {host.hostType === "UNDER_AGENCY" && host.agencyId ? (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-[#130538] border border-[#362168] space-y-2">
                  <span className="text-[10px] text-pink-400 uppercase font-bold tracking-wider">
                    Recruited By Agency
                  </span>
                  <div className="text-base font-bold text-white">{host.agencyName}</div>
                  <div className="text-xs font-mono text-[#A78BFA]">{host.agencyCode}</div>
                  <p className="text-[11px] text-slate-400 pt-1">
                    Agency receives agreed commission split on host live call diamond turnover.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/agencies/${host.agencyId}`)}
                  className="w-full py-2 px-3 rounded-xl text-xs font-bold text-pink-300 hover:text-white bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/25 transition-all cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <span>View Agency Profile</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#130538] border border-[#362168] text-center space-y-2">
                <div className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                  Independent Individual Creator
                </div>
                <p className="text-[11px] text-slate-400">
                  Not contracted under an agency. 100% net earnings route directly to the host wallet.
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onReassignAgency}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 transition-all cursor-pointer shadow-md"
          >
            {host.hostType === "UNDER_AGENCY" ? "Reassign or Detach Agency" : "Assign to an Agency"}
          </button>
        </div>
      </div>
    </div>
  );
};
