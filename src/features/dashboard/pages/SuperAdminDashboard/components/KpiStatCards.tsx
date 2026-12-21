import React from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Video,
  Building2,
  Wallet,
  Gem,
  Gift,
  ArrowDownToLine,
} from "lucide-react";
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
      title: "Diamonds Purchased",
      value: data?.totalDiamondsPurchased ?? data?.totalCoinsPurchased,
      icon: Gem,
      iconBg: "bg-amber-500/30 text-amber-400 border-amber-500/30",
      path: access.packages ? ROUTES.DIAMOND_PACKAGES : ROUTES.BUY_REQUESTS,
      currency: false,
    },
    access.agencies && {
      title: "Total Agencies",
      value: data?.totalAgencies,
      icon: Building2,
      iconBg: "bg-sky-600/30 text-sky-400 border-sky-500/30",
      path: ROUTES.AGENCY_APPLICATIONS,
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
    access.commissions && {
      title: "Gift commission",
      value: data?.totalGiftCommission,
      detail:
        data?.totalGiftCommissionAmount == null
          ? "Admin share"
          : `৳${data.totalGiftCommissionAmount.toLocaleString("en-US")} equivalent`,
      icon: Gift,
      iconBg: "bg-fuchsia-600/30 text-fuchsia-300 border-fuchsia-500/30",
      path: ROUTES.GIFTS,
      currency: false,
    },
    access.commissions && {
      title: "Game & share commission",
      value: data?.totalOtherCommission,
      detail:
        data?.totalOtherCommissionAmount == null
          ? "Admin share"
          : `৳${data.totalOtherCommissionAmount.toLocaleString("en-US")} equivalent`,
      icon: Gem,
      iconBg: "bg-violet-600/30 text-violet-300 border-violet-500/30",
      path: ROUTES.SETTINGS,
      currency: false,
    },
    access.withdrawals && {
      title: "Withdrawn",
      value: data?.totalWithdrawnAmount,
      detail: "Approved payouts",
      icon: ArrowDownToLine,
      iconBg: "bg-pink-600/30 text-pink-300 border-pink-500/30",
      path: ROUTES.WITHDRAWALS,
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
          const formattedValue =
            card.value === undefined
              ? "—"
              : card.currency
                ? `৳${card.value.toLocaleString("en-US")}`
                : card.value.toLocaleString("en-US");
          return (
            <Link
              key={card.title}
              to={card.path}
              aria-busy={isLoading}
              tabIndex={isLoading ? -1 : undefined}
              className={`group relative rounded-2xl bg-[#1F1142] border border-[#362168] p-5 shadow-xl transition-all duration-200 ${isLoading ? "pointer-events-none animate-pulse" : "hover:border-[#6DF8FB]/40 hover:-translate-y-0.5"}`}
            >
              {isLoading ? (
                <div aria-hidden="true" className="space-y-4">
                  <div className="w-11 h-11 rounded-full bg-[#362168]" />
                  <div className="space-y-2">
                    <div className="h-3 w-24 rounded bg-[#362168]" />
                    <div className="h-9 w-32 rounded bg-[#362168]" />
                    {"detail" in card && card.detail && (
                      <div className="h-2.5 w-20 rounded bg-[#362168]" />
                    )}
                  </div>
                </div>
              ) : (
                <>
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
                    {"detail" in card && card.detail && (
                      <p className="pt-1 text-[10px] text-slate-500">{card.detail}</p>
                    )}
                  </div>
                </>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default KpiStatCards;
