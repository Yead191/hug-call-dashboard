import React from "react";
import { Link } from "react-router-dom";
import { Users, Video, Building2, Coins, Wallet } from "lucide-react";
import type { DashboardOverview } from "@/api/dashboardApi";
import { ROUTES } from "@/routes/routePaths";
import { useDashboardAccess } from "../useDashboardAccess";

export interface KpiStatCardsProps {
  data?: DashboardOverview;
  isLoading?: boolean;
  error?: string;
}

export const KpiStatCards: React.FC<KpiStatCardsProps> = ({
  data,
  isLoading = false,
  error,
}) => {
  const access = useDashboardAccess();
  const cards = [
    access.users && {
      title: "Total Users",
      value: data?.totalUsers,
      icon: Users,
      iconBg: "bg-indigo-600/30 text-indigo-400 border-indigo-500/30",
      path: ROUTES.USERS,
      currency: false,
    },
    access.hosts && {
      title: "Total Hosts",
      value: data?.totalHosts,
      icon: Video,
      iconBg: "bg-purple-600/30 text-purple-400 border-purple-500/30",
      path: ROUTES.HOSTS,
      currency: false,
    },
    access.diamonds && {
      title: "Coins Purchased",
      value: data?.totalCoinsPurchased,
      icon: Coins,
      iconBg: "bg-amber-500/30 text-amber-400 border-amber-500/30",
      path: access.packages ? ROUTES.DIAMOND_PACKAGES : ROUTES.BUY_REQUESTS,
      currency: false,
    },
    access.agencies && {
      title: "Total Agencies",
      value: data?.totalAgencies,
      icon: Building2,
      iconBg: "bg-sky-600/30 text-sky-400 border-sky-500/30",
      path: ROUTES.AGENCIES,
      currency: false,
    },
    access.diamonds && {
      title: "Purchase Amount",
      value: data?.totalPurchaseAmount,
      icon: Wallet,
      iconBg: "bg-emerald-600/30 text-emerald-400 border-emerald-500/30",
      path: access.packages ? ROUTES.DIAMOND_PACKAGES : ROUTES.BUY_REQUESTS,
      currency: true,
    },
  ].filter((card) => card !== false);

  const columns =
    cards.length >= 5
      ? "sm:grid-cols-2 lg:grid-cols-5"
      : cards.length === 4
        ? "sm:grid-cols-2 lg:grid-cols-4"
        : cards.length === 3
          ? "sm:grid-cols-2 lg:grid-cols-3"
          : "sm:grid-cols-2";

  return (
    <div className="space-y-3">
      {error && (
        <p role="alert" className="text-sm text-rose-300">
          Unable to load dashboard statistics: {error}
        </p>
      )}
      <div className={`grid grid-cols-1 ${columns} gap-4`}>
        {cards.map((card) => {
          const Icon = card.icon;
          const formattedValue = isLoading
            ? "Loading…"
            : card.value === undefined
              ? "—"
              : card.currency
                ? `৳${card.value.toLocaleString("en-US")}`
                : card.value.toLocaleString("en-US");
          return (
            <Link
              key={card.title}
              to={card.path}
              className="group relative rounded-2xl bg-[#1F1142] border border-[#362168] p-5 shadow-xl hover:border-[#6DF8FB]/40 transition-all duration-200 hover:-translate-y-0.5"
            >
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center border shrink-0 ${card.iconBg} group-hover:scale-105 transition-transform`}
              >
                <Icon className="w-5 h-5" />
              </div>

              <div className="mt-4 space-y-0.5">
                <span className="text-xs text-slate-400 font-medium block">
                  {card.title}
                </span>
                <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {formattedValue}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default KpiStatCards;
