import React from "react";
import { Users, User, Building2, Clock, CheckCircle2, Radio } from "lucide-react";
import { HostEntity } from "@/features/shared/types";

interface HostStatsCardsProps {
  hosts: HostEntity[];
  onSelectFilter?: (key: "ALL" | "INDIVIDUAL" | "UNDER_AGENCY" | "PENDING_VERIFICATION") => void;
}

export const HostStatsCards: React.FC<HostStatsCardsProps> = ({
  hosts,
  onSelectFilter,
}) => {
  const total = hosts.length;
  const individual = hosts.filter((h) => h.hostType === "INDIVIDUAL").length;
  const underAgency = hosts.filter((h) => h.hostType === "UNDER_AGENCY").length;
  const pending = hosts.filter((h) => h.verificationStatus === "pending").length;
  const active = hosts.filter((h) => h.accountStatus === "active").length;
  const liveNow = hosts.filter((h) => h.isLive).length;

  const stats = [
    {
      title: "Total Creators",
      count: total,
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-500/10 border-blue-500/20",
      action: () => onSelectFilter?.("ALL"),
    },
    {
      title: "Individual Hosts",
      count: individual,
      icon: User,
      color: "text-purple-400",
      bg: "bg-purple-500/10 border-purple-500/20",
      action: () => onSelectFilter?.("INDIVIDUAL"),
    },
    {
      title: "Under Agency",
      count: underAgency,
      icon: Building2,
      color: "text-pink-400",
      bg: "bg-pink-500/10 border-pink-500/20",
      action: () => onSelectFilter?.("UNDER_AGENCY"),
    },
    {
      title: "Pending Verification",
      count: pending,
      icon: Clock,
      color: "text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/20",
      action: () => onSelectFilter?.("PENDING_VERIFICATION"),
      highlight: pending > 0,
    },
    {
      title: "Active Accounts",
      count: active,
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: "Live Streaming Now",
      count: liveNow,
      icon: Radio,
      color: "text-[#6DF8FB]",
      bg: "bg-[#6DF8FB]/10 border-[#6DF8FB]/20",
      pulse: liveNow > 0,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {stats.map((item, idx) => {
        const Icon = item.icon;
        return (
          <div
            key={idx}
            onClick={item.action}
            className={`rounded-2xl bg-[#1F1142] border p-4 shadow-lg transition-all ${
              item.highlight
                ? "border-amber-500/50 hover:border-amber-400"
                : "border-[#362168] hover:border-[#6DF8FB]/40"
            } ${item.action ? "cursor-pointer" : ""}`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-medium text-slate-400 truncate">
                {item.title}
              </span>
              <div
                className={`w-7 h-7 rounded-xl ${item.bg} border flex items-center justify-center shrink-0 ${
                  item.pulse ? "relative" : ""
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                {item.pulse && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#6DF8FB] animate-ping" />
                )}
              </div>
            </div>

            <div className="text-xl font-bold text-white tracking-tight">
              {item.count}
            </div>
          </div>
        );
      })}
    </div>
  );
};
