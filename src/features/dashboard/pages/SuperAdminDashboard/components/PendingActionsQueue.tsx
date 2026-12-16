import React from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowDownToLine,
  Building2,
  ChevronRight,
  Flag,
  Gem,
  UserCheck,
} from "lucide-react";
import { normalizeApiError } from "@/api/apiError";
import {
  PendingActionItem,
  useGetDashboardPendingActionsQuery,
} from "@/api/dashboardApi";
import { ROUTES } from "@/routes/routePaths";

const ACTION_PRESENTATION: Record<
  PendingActionItem["key"],
  {
    path?: string;
    icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
    countColor: string;
  }
> = {
  hostVerification: {
    path: ROUTES.HOST_VERIFICATION,
    icon: UserCheck,
    iconBg: "bg-blue-600/20 text-blue-400 border-blue-500/30",
    countColor: "text-blue-400 group-hover:text-blue-300",
  },
  withdrawalRequests: {
    path: ROUTES.WITHDRAWALS,
    icon: ArrowDownToLine,
    iconBg: "bg-pink-600/20 text-pink-400 border-pink-500/30",
    countColor: "text-pink-400 group-hover:text-pink-300",
  },
  diamondBuyRequests: {
    path: ROUTES.BUY_REQUESTS,
    icon: Gem,
    iconBg: "bg-amber-600/20 text-amber-400 border-amber-500/30",
    countColor: "text-amber-400 group-hover:text-amber-300",
  },
  agencyApplications: {
    path: ROUTES.AGENCY_APPLICATIONS,
    icon: Building2,
    iconBg: "bg-purple-600/20 text-purple-400 border-purple-500/30",
    countColor: "text-purple-400 group-hover:text-purple-300",
  },
  reports: {
    path: ROUTES.REPORTS,
    icon: Flag,
    iconBg: "bg-rose-600/20 text-rose-400 border-rose-500/30",
    countColor: "text-rose-400 group-hover:text-rose-300",
  },
};

export const PendingActionsQueue: React.FC = () => {
  const {
    data: response,
    error,
    isLoading,
  } = useGetDashboardPendingActionsQuery(undefined, {
    refetchOnFocus: true,
    refetchOnReconnect: true,
    refetchOnMountOrArgChange: true,
  });
  const data = response?.data;
  const errorMessage = error ? normalizeApiError(error).message : undefined;

  return (
    <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4 shadow-xl sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-[#362168]/50 pb-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-white sm:text-lg">
            <AlertCircle className="h-4 w-4 text-[#A78BFA]" />
            Pending Actions
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Workflows requiring operational or executive sign-off
          </p>
        </div>
        {data && (
          <span className="whitespace-nowrap rounded-full border border-[#362168] bg-[#2A1A50] px-3 py-1 text-xs font-bold text-[#6DF8FB]">
            {data.total.toLocaleString("en-US")} Total
          </span>
        )}
      </div>

      {errorMessage && (
        <p role="alert" className="mb-3 text-sm text-rose-300">
          Unable to load pending actions: {errorMessage}
        </p>
      )}

      {isLoading ? (
        <p className="py-8 text-center text-sm text-slate-400" aria-live="polite">
          Loading pending actions…
        </p>
      ) : data ? (
        data.items.length > 0 ? (
          <ul className="grid grid-cols-1 gap-2">
            {data.items.map((item) => {
              const presentation = ACTION_PRESENTATION[item.key];
              const Icon = presentation.icon;
              const row = (
                <>
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${presentation.iconBg}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="block truncate text-xs font-bold leading-tight text-white">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-slate-400">
                        {item.description}
                      </span>
                    </div>
                  </div>

                  <div className="ml-2 flex shrink-0 items-center gap-1.5">
                    {item.available ? (
                      <>
                        <span className={`text-base font-bold ${presentation.countColor}`}>
                          {item.count === null
                            ? "—"
                            : item.count.toLocaleString("en-US")}
                        </span>
                        {presentation.path && (
                          <ChevronRight className="h-4 w-4 text-slate-500 transition-colors group-hover:text-white" />
                        )}
                      </>
                    ) : (
                      <span className="text-xs font-medium text-slate-400">
                        Coming soon
                      </span>
                    )}
                  </div>
                </>
              );
              const className =
                "flex items-center justify-between rounded-xl border border-[#362168]/60 bg-[#130538]/50 p-3 transition-all " +
                (item.available && presentation.path
                  ? "group cursor-pointer hover:border-[#6DF8FB]/40 hover:bg-[#2A1A50]"
                  : "opacity-70");

              return (
                <li key={item.key}>
                  {item.available && presentation.path ? (
                    <Link to={presentation.path} className={className}>
                      {row}
                    </Link>
                  ) : (
                    <div className={className}>{row}</div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-8 text-center text-sm text-slate-400">
            No pending actions.
          </p>
        )
      ) : errorMessage ? null : (
        <p className="py-8 text-center text-sm text-slate-400">
          Pending actions are unavailable.
        </p>
      )}
    </section>
  );
};

export default PendingActionsQueue;
