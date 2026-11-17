import React from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  UserPlus,
  CheckCircle2,
  ArrowDownToLine,
  Flag,
  Building2,
  ArrowRight,
} from "lucide-react";
import { ROUTES } from "@/routes/routePaths";
import { useDashboardAccess } from "../useDashboardAccess";

export interface ActivityFeedItem {
  id: string;
  type: "USER_REGISTERED" | "HOST_VERIFIED" | "WITHDRAWAL_REQUEST" | "REPORT_SUBMITTED" | "AGENCY_REGISTERED";
  title: string;
  subtitle: string;
  timeAgo: string;
  path: string;
}

const DEFAULT_ACTIVITIES: ActivityFeedItem[] = [
  {
    id: "act-1",
    type: "USER_REGISTERED",
    title: "New User Registered",
    subtitle: "user_28452",
    timeAgo: "2m ago",
    path: ROUTES.USERS,
  },
  {
    id: "act-2",
    type: "HOST_VERIFIED",
    title: "Host Verification Approved",
    subtitle: "Ayesha Khan",
    timeAgo: "5m ago",
    path: ROUTES.HOSTS,
  },
  {
    id: "act-3",
    type: "WITHDRAWAL_REQUEST",
    title: "Withdrawal Request",
    subtitle: "$500 - Pending",
    timeAgo: "8m ago",
    path: ROUTES.WITHDRAWALS,
  },
  {
    id: "act-4",
    type: "REPORT_SUBMITTED",
    title: "Report Submitted",
    subtitle: "Safety Flag • Pending",
    timeAgo: "10m ago",
    path: ROUTES.REPORTS,
  },
  {
    id: "act-5",
    type: "AGENCY_REGISTERED",
    title: "New Agency Registered",
    subtitle: "Star Agency",
    timeAgo: "15m ago",
    path: ROUTES.AGENCIES,
  },
  {
    id: "act-6",
    type: "USER_REGISTERED",
    title: "New User Registered",
    subtitle: "user_91240",
    timeAgo: "21m ago",
    path: ROUTES.USERS,
  },
  {
    id: "act-7",
    type: "WITHDRAWAL_REQUEST",
    title: "Withdrawal Request",
    subtitle: "$500 - Pending",
    timeAgo: "30m ago",
    path: ROUTES.WITHDRAWALS,
  },
  {
    id: "act-8",
    type: "HOST_VERIFIED",
    title: "Host Verification Approved",
    subtitle: "Ayesha Khan",
    timeAgo: "1h ago",
    path: ROUTES.HOSTS,
  },
];

export const RecentActivityFeed: React.FC = () => {
  const access = useDashboardAccess();
  const activities = DEFAULT_ACTIVITIES.filter((item) => {
    if (item.type === "USER_REGISTERED") return access.users;
    if (item.type === "HOST_VERIFIED") return access.hosts;
    if (item.type === "WITHDRAWAL_REQUEST") return access.withdrawals;
    if (item.type === "AGENCY_REGISTERED") return access.agencies;
    return access.reports;
  });

  if (activities.length === 0) return null;

  const getIcon = (type: ActivityFeedItem["type"]) => {
    switch (type) {
      case "USER_REGISTERED":
        return <UserPlus className="w-3.5 h-3.5 text-sky-400" />;
      case "HOST_VERIFIED":
        return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />;
      case "WITHDRAWAL_REQUEST":
        return <ArrowDownToLine className="w-3.5 h-3.5 text-pink-400" />;
      case "REPORT_SUBMITTED":
        return <Flag className="w-3.5 h-3.5 text-amber-400" />;
      case "AGENCY_REGISTERED":
        return <Building2 className="w-3.5 h-3.5 text-indigo-400" />;
      default:
        return <Bell className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 sm:p-6 shadow-xl flex flex-col justify-between h-full space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-[#362168]/50">
        <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
          Recent Activity
        </h2>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
          Live Feed
        </span>
      </div>

      {/* Feed List */}
      <div className="space-y-3 overflow-y-auto max-h-[380px] pr-1">
        {activities.map((act) => (
          <Link
            key={act.id}
            to={act.path}
            className="flex items-center justify-between p-2.5 rounded-xl hover:bg-[#2A1A50]/60 border border-transparent hover:border-[#362168] transition-all group"
          >
            <div className="flex items-center gap-3 truncate">
              {/* Icon */}
              <div className="w-8 h-8 rounded-full bg-[#130538] border border-[#362168] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                {getIcon(act.type)}
              </div>

              {/* Text */}
              <div className="truncate">
                <span className="text-xs font-bold text-white block leading-tight group-hover:text-[#6DF8FB] transition-colors truncate">
                  {act.title}
                </span>
                <span className="text-[11px] text-slate-400 block truncate mt-0.5">
                  {act.subtitle}
                </span>
              </div>
            </div>

            {/* Time Stamp */}
            <span className="text-[10px] text-slate-400 font-medium shrink-0 ml-2">
              {act.timeAgo}
            </span>
          </Link>
        ))}
      </div>

      {/* Footer Link */}
      {access.auditLogs && (
        <div className="pt-2 border-t border-[#362168]/50 text-right">
          <Link
            to={ROUTES.AUDIT_LOGS}
            className="inline-flex items-center gap-1.5 text-xs text-[#6DF8FB] hover:underline font-semibold"
          >
            <span>View All Audit Logs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
};

export default RecentActivityFeed;
