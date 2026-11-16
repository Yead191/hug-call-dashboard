import React from "react";
import { Building2, CheckCircle2, Clock, ShieldAlert } from "lucide-react";
import { AgencyEntity } from "@/features/shared/types";

interface AgencyStatsCardsProps {
  agencies: AgencyEntity[];
}

export const AgencyStatsCards: React.FC<AgencyStatsCardsProps> = ({ agencies }) => {
  const total = agencies.length;
  const activeCount = agencies.filter((a) => a.accountStatus === "active").length;
  const pendingVerificationCount = agencies.filter(
    (a) => a.verificationStatus === "pending"
  ).length;
  const suspendedOrBannedCount = agencies.filter(
    (a) => a.accountStatus === "suspended" || a.accountStatus === "banned"
  ).length;

  const stats = [
    {
      label: "Total Agencies",
      value: total,
      subtext: "Platform talent hubs",
      icon: Building2,
      iconColor: "text-blue-400",
      iconBg: "bg-blue-600/20 border-blue-500/30",
    },
    {
      label: "Active Agencies",
      value: activeCount,
      subtext: `${Math.round((activeCount / (total || 1)) * 100)}% operational`,
      icon: CheckCircle2,
      iconColor: "text-emerald-400",
      iconBg: "bg-emerald-600/20 border-emerald-500/30",
    },
    {
      label: "Pending Verification",
      value: pendingVerificationCount,
      subtext: "Awaiting document review",
      icon: Clock,
      iconColor: "text-amber-400",
      iconBg: "bg-amber-600/20 border-amber-500/30",
    },
    {
      label: "Suspended / Banned",
      value: suspendedOrBannedCount,
      subtext: "Sanctioned organizations",
      icon: ShieldAlert,
      iconColor: "text-rose-400",
      iconBg: "bg-rose-600/20 border-rose-500/30",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const IconComponent = stat.icon;
        return (
          <div
            key={stat.label}
            className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 shadow-lg flex items-center justify-between hover:border-[#6DF8FB]/30 transition-all"
          >
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-400">{stat.label}</span>
              <div className="text-2xl font-bold text-white tracking-tight">{stat.value}</div>
              <p className="text-[11px] text-slate-400">{stat.subtext}</p>
            </div>
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center border shrink-0 ${stat.iconBg} ${stat.iconColor}`}
            >
              <IconComponent className="w-6 h-6" />
            </div>
          </div>
        );
      })}
    </div>
  );
};
