import React from "react";
import { Users, UserCheck, UserX, Ban, MailCheck } from "lucide-react";
import { UserEntity, UserListTab } from "../types/user.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";

interface UserStatsCardsProps {
  users: UserEntity[];
  onSelectTab?: (tab: UserListTab) => void;
}

export const UserStatsCards: React.FC<UserStatsCardsProps> = ({
  users,
  onSelectTab,
}) => {
  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.accountStatus === "active").length;
  const suspendedUsers = users.filter((u) => u.accountStatus === "suspended").length;
  const bannedUsers = users.filter((u) => u.accountStatus === "banned").length;
  const verifiedEmails = users.filter((u) => u.isEmailVerified).length;
  const totalAvailableDiamonds = users.reduce((acc, u) => acc + (u.availableDiamonds || 0), 0);
  const totalSpentDiamonds = users.reduce((acc, u) => acc + (u.spentDiamonds || 0), 0);

  const stats = [
    {
      title: "Total Users",
      value: totalUsers,
      subtext: `${verifiedEmails} email verified`,
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-500/10 border-blue-500/20",
      action: () => onSelectTab?.("ALL"),
    },
    {
      title: "Active Accounts",
      value: activeUsers,
      subtext: `${Math.round((activeUsers / (totalUsers || 1)) * 100)}% active rate`,
      icon: UserCheck,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/20",
      action: () => onSelectTab?.("ACTIVE"),
    },
    {
      title: "Suspended",
      value: suspendedUsers,
      subtext: "Policy violation reviews",
      icon: UserX,
      color: "text-orange-400",
      bg: "bg-orange-500/10 border-orange-500/20",
      action: () => onSelectTab?.("SUSPENDED"),
      highlight: suspendedUsers > 0,
    },
    {
      title: "Permanent Bans",
      value: bannedUsers,
      subtext: "Fraud & severe violations",
      icon: Ban,
      color: "text-rose-400",
      bg: "bg-rose-500/10 border-rose-500/20",
      action: () => onSelectTab?.("BANNED"),
      highlight: bannedUsers > 0,
    },
    {
      title: "Email Verified",
      value: `${verifiedEmails}/${totalUsers}`,
      subtext: `${totalUsers - verifiedEmails} unverified`,
      icon: MailCheck,
      color: "text-[#6DF8FB]",
      bg: "bg-[#6DF8FB]/10 border-[#6DF8FB]/20",
      action: () => onSelectTab?.("UNVERIFIED_EMAIL"),
    },
  ];

  return (
    <div className="space-y-3">
      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {stats.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              onClick={item.action}
              className={`rounded-2xl bg-[#1F1142] border p-4 shadow-lg transition-all ${
                item.highlight
                  ? "border-orange-500/50 hover:border-orange-400"
                  : "border-[#362168] hover:border-[#6DF8FB]/40"
              } ${onSelectTab ? "cursor-pointer" : ""}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium text-slate-400 truncate">
                  {item.title}
                </span>
                <div
                  className={`w-7 h-7 rounded-xl ${item.bg} border flex items-center justify-center shrink-0`}
                >
                  <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                </div>
              </div>

              <div className="text-xl font-bold text-white tracking-tight">
                {item.value}
              </div>
              <div className="text-[11px] text-slate-400 mt-1 truncate">
                {item.subtext}
              </div>
            </div>
          );
        })}
      </div>

      {/* Diamond Economy Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-2xl bg-gradient-to-r from-[#1F1142] to-[#251552] border border-[#362168] p-4 shadow-lg flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Total Diamonds In User Wallets
            </div>
            <div className="text-xs text-slate-300">
              Circulating user balances available for video calls & gifts
            </div>
          </div>
          <div className="shrink-0 pl-3">
            <DiamondAmount amount={totalAvailableDiamonds} size="xl" />
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-r from-[#1F1142] to-[#251552] border border-[#362168] p-4 shadow-lg flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Total Diamonds Spent By Users
            </div>
            <div className="text-xs text-slate-300">
              Lifetime diamond consumption across all calls & interactive rooms
            </div>
          </div>
          <div className="shrink-0 pl-3">
            <DiamondAmount amount={totalSpentDiamonds} size="xl" />
          </div>
        </div>
      </div>
    </div>
  );
};
