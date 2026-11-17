import React from "react";
import { Link } from "react-router-dom";
import { Users, Video, Gem, Building2, TrendingUp } from "lucide-react";
import { ROUTES } from "@/routes/routePaths";
import { useDashboardAccess } from "../useDashboardAccess";

export interface KpiData {
  totalUsers: number;
  usersTrend: string;
  activeHosts: number;
  hostsTrend: string;
  diamondsPurchased: number;
  diamondsTrend: string;
  totalAgencies: number;
  agenciesTrend: string;
}

export interface KpiStatCardsProps {
  data?: Partial<KpiData>;
}

export const KpiStatCards: React.FC<KpiStatCardsProps> = ({ data }) => {
  const access = useDashboardAccess();
  const cards = [
    access.users && {
      title: "Total Users",
      value: (data?.totalUsers ?? 128547).toLocaleString(),
      change: data?.usersTrend || "12.8%",
      icon: Users,
      iconBg: "bg-indigo-600/30 text-indigo-400 border-indigo-500/30",
      path: ROUTES.USERS,
    },
    access.hosts && {
      title: "Active Hosts",
      value: (data?.activeHosts ?? 3240).toLocaleString(),
      change: data?.hostsTrend || "8.4%",
      icon: Video,
      iconBg: "bg-purple-600/30 text-purple-400 border-purple-500/30",
      path: ROUTES.HOSTS,
    },
    access.diamonds && {
      title: "Diamonds Purchased",
      value: (data?.diamondsPurchased ?? 2457890).toLocaleString(),
      change: data?.diamondsTrend || "15.2%",
      icon: Gem,
      iconBg: "bg-amber-500/30 text-amber-400 border-amber-500/30",
      path: access.packages ? ROUTES.DIAMOND_PACKAGES : ROUTES.BUY_REQUESTS,
    },
    access.agencies && {
      title: "Agencies",
      value: (data?.totalAgencies ?? 86).toLocaleString(),
      change: data?.agenciesTrend || "6.1%",
      icon: Building2,
      iconBg: "bg-sky-600/30 text-sky-400 border-sky-500/30",
      path: ROUTES.AGENCIES,
    },
  ].filter((card) => card !== false);

  const columns =
    cards.length >= 4
      ? "sm:grid-cols-2 lg:grid-cols-4"
      : cards.length === 3
        ? "sm:grid-cols-2 lg:grid-cols-3"
        : "sm:grid-cols-2";

  return (
    <div className={`grid grid-cols-1 ${columns} gap-4`}>
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Link
            key={card.title}
            to={card.path}
            className="group relative rounded-2xl bg-[#1F1142] border border-[#362168] p-5 shadow-xl hover:border-[#6DF8FB]/40 transition-all duration-200 hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between gap-3">
              {/* Icon Container */}
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center border shrink-0 ${card.iconBg} group-hover:scale-105 transition-transform`}
              >
                <Icon className="w-5 h-5" />
              </div>

              {/* Trend Indicator */}
              <div className="flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>▲ {card.change}</span>
              </div>
            </div>

            <div className="mt-4 space-y-0.5">
              <span className="text-xs text-slate-400 font-medium block">
                {card.title}
              </span>
              <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {card.value}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
};

export default KpiStatCards;
