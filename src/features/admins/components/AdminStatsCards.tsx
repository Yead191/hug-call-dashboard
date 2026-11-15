import React from "react";
import { ShieldCheck, UserCheck, ShieldAlert, Users } from "lucide-react";
import { AdminEntity } from "../types/admin.types";

interface AdminStatsCardsProps {
  admins: AdminEntity[];
}

export const AdminStatsCards: React.FC<AdminStatsCardsProps> = ({ admins }) => {
  const total = admins.length;
  const activeCount = admins.filter((a) => a.status === "ACTIVE").length;
  const superAdminCount = admins.filter((a) => a.role === "SUPER_ADMIN").length;
  const suspendedOrInactiveCount = admins.filter(
    (a) => a.status === "INACTIVE" || a.status === "SUSPENDED"
  ).length;

  const stats = [
    {
      label: "Total Admins",
      value: total,
      subtext: "Platform staff",
      icon: Users,
      iconColor: "text-blue-400",
      iconBg: "bg-blue-600/20 border-blue-500/30",
    },
    {
      label: "Active Operators",
      value: activeCount,
      subtext: `${Math.round((activeCount / (total || 1)) * 100)}% operational`,
      icon: UserCheck,
      iconColor: "text-[#6DF8FB]",
      iconBg: "bg-[#6DF8FB]/15 border-[#6DF8FB]/30",
    },
    {
      label: "Super Admins",
      value: superAdminCount,
      subtext: "Full platform authority",
      icon: ShieldCheck,
      iconColor: "text-purple-400",
      iconBg: "bg-purple-600/20 border-purple-500/30",
    },
    {
      label: "Inactive / Suspended",
      value: suspendedOrInactiveCount,
      subtext: "Restricted access",
      icon: ShieldAlert,
      iconColor: "text-amber-400",
      iconBg: "bg-amber-600/20 border-amber-500/30",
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
