import React from "react";
import { Link } from "react-router-dom";
import {
  UserCheck,
  ArrowDownToLine,
  Gem,
  Building2,
  Flag,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { ROUTES } from "@/routes/routePaths";
import { useDashboardAccess } from "../useDashboardAccess";

export interface PendingActionItem {
  id: string;
  title: string;
  description: string;
  count: number;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  countColor: string;
}

const DEFAULT_PENDING_ACTIONS: PendingActionItem[] = [
  {
    id: "action-1",
    title: "Host Verification",
    description: "Application awaiting review",
    count: 24,
    path: ROUTES.VERIFICATION,
    icon: UserCheck,
    iconBg: "bg-blue-600/20 text-blue-400 border-blue-500/30",
    countColor: "text-blue-400 group-hover:text-blue-300",
  },
  {
    id: "action-2",
    title: "Withdrawal Requests",
    description: "Awaiting processing",
    count: 17,
    path: ROUTES.WITHDRAWALS,
    icon: ArrowDownToLine,
    iconBg: "bg-pink-600/20 text-pink-400 border-pink-500/30",
    countColor: "text-pink-400 group-hover:text-pink-300",
  },
  {
    id: "action-3",
    title: "Diamond Buy Requests",
    description: "Awaiting processing",
    count: 148,
    path: ROUTES.BUY_REQUESTS,
    icon: Gem,
    iconBg: "bg-amber-600/20 text-amber-400 border-amber-500/30",
    countColor: "text-amber-400 group-hover:text-amber-300",
  },
  {
    id: "action-4",
    title: "Agency Applications",
    description: "New agency registrations",
    count: 8,
    path: ROUTES.AGENCIES,
    icon: Building2,
    iconBg: "bg-purple-600/20 text-purple-400 border-purple-500/30",
    countColor: "text-purple-400 group-hover:text-purple-300",
  },
  {
    id: "action-5",
    title: "Reports & Safety Flags",
    description: "User violations pending",
    count: 5,
    path: ROUTES.REPORTS,
    icon: Flag,
    iconBg: "bg-rose-600/20 text-rose-400 border-rose-500/30",
    countColor: "text-rose-400 group-hover:text-rose-300",
  },
];

export const PendingActionsQueue: React.FC = () => {
  const access = useDashboardAccess();
  const actions = DEFAULT_PENDING_ACTIONS.filter((item) => {
    if (item.id === "action-1") return access.verification;
    if (item.id === "action-2") return access.withdrawals;
    if (item.id === "action-3") return access.buyRequests;
    if (item.id === "action-4") return access.agencies;
    return access.reports;
  });

  if (actions.length === 0) return null;

  const total = actions.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 sm:p-6 shadow-xl flex flex-col justify-between space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-[#362168]/50">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#A78BFA]" />
            Pending Actions
          </h2>
          <p className="text-xs text-slate-400">
            Workflows requiring operational or executive sign-off
          </p>
        </div>

        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#2A1A50] text-[#6DF8FB] border border-[#362168] text-nowrap">
          {total} Total
        </span>
      </div>

      {/* Action Items List */}
      <div className="space-y-2.5">
        {actions.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.id}
              to={item.path}
              className="flex items-center justify-between p-3 rounded-xl bg-[#130538]/50 hover:bg-[#2A1A50] border border-[#362168]/60 hover:border-[#6DF8FB]/40 transition-all group cursor-pointer"
            >
              <div className="flex items-center gap-3 truncate">
                {/* Circular Icon */}
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center border shrink-0 ${item.iconBg} group-hover:scale-105 transition-transform`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                {/* Title & Description */}
                <div className="truncate">
                  <span className="text-xs font-bold text-white block leading-tight group-hover:text-[#6DF8FB] transition-colors truncate">
                    {item.title}
                  </span>
                  <span className="text-[11px] text-slate-400 block truncate mt-0.5">
                    {item.description}
                  </span>
                </div>
              </div>

              {/* Count & Arrow */}
              <div className="flex items-center gap-1.5 ml-2 shrink-0">
                <span className={`text-base font-bold ${item.countColor}`}>
                  {item.count}
                </span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default PendingActionsQueue;
