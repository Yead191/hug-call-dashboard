import React, { useState } from "react";
import { normalizeApiError } from "@/api/apiError";
import {
  useGetDashboardMonthlyOverviewQuery,
  type MonthlyMetric,
  type MonthlyOverview,
} from "@/api/dashboardApi";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const FIRST_YEAR = 2020;
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from(
  { length: CURRENT_YEAR - FIRST_YEAR + 1 },
  (_, index) => CURRENT_YEAR - index,
);
const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

const METRICS: {
  key: MonthlyMetric;
  label: string;
  color: string;
  total: (data: MonthlyOverview | undefined) => number | undefined;
}[] = [
  {
    key: "revenue",
    label: "Revenue",
    color: "#6DF8FB",
    total: (data) => data?.total,
  },
  {
    key: "coins",
    label: "Coins",
    color: "#B69CFF",
    total: (data) => data?.total,
  },
  {
    key: "users",
    label: "New Users",
    color: "#FBBF75",
    total: (data) => data?.total,
  },
];

interface MonthlyChartSnapshot {
  year: number;
  rows: Array<{
    month: string;
    revenue: number;
    coins: number;
    users: number;
  }>;
  totals: Record<MonthlyMetric, number>;
}

function isCompleteYear(
  data: Array<MonthlyOverview | undefined>,
  year: number,
): data is [MonthlyOverview, MonthlyOverview, MonthlyOverview] {
  return (
    data.length === 3 &&
    data.every((item) => item?.year === year) &&
    data[0]?.metric === "revenue" &&
    data[1]?.metric === "coins" &&
    data[2]?.metric === "users"
  );
}

function createSnapshot(
  data: [MonthlyOverview, MonthlyOverview, MonthlyOverview],
): MonthlyChartSnapshot {
  const [revenue, coins, users] = data;
  return {
    year: revenue.year,
    totals: {
      revenue: revenue.total,
      coins: coins.total,
      users: users.total,
    },
    rows: revenue.labels.map((month, index) => ({
      month,
      revenue: revenue.data[index],
      coins: coins.data[index],
      users: users.data[index],
    })),
  };
}

function formatValue(metric: MonthlyMetric, value: number) {
  const formatted = NUMBER_FORMAT.format(value);
  return metric === "revenue" ? `৳${formatted}` : formatted;
}

export const MonthlyOverviewChart: React.FC = () => {
  const [year, setYear] = useState(CURRENT_YEAR);
  const [previousSnapshot, setPreviousSnapshot] =
    useState<MonthlyChartSnapshot | null>(null);
  const revenueQuery = useGetDashboardMonthlyOverviewQuery(
    { year, metric: "revenue" },
    { refetchOnFocus: true, refetchOnReconnect: true },
  );
  const coinsQuery = useGetDashboardMonthlyOverviewQuery(
    { year, metric: "coins" },
    { refetchOnFocus: true, refetchOnReconnect: true },
  );
  const usersQuery = useGetDashboardMonthlyOverviewQuery(
    { year, metric: "users" },
    { refetchOnFocus: true, refetchOnReconnect: true },
  );

  const currentData = [
    revenueQuery.data?.data,
    coinsQuery.data?.data,
    usersQuery.data?.data,
  ];
  const currentSnapshot = isCompleteYear(currentData, year)
    ? createSnapshot(currentData)
    : null;
  const snapshot = currentSnapshot ?? previousSnapshot;
  const isFetching =
    revenueQuery.isFetching ||
    coinsQuery.isFetching ||
    usersQuery.isFetching;
  const isLoading =
    revenueQuery.isLoading || coinsQuery.isLoading || usersQuery.isLoading;
  const errorMessages = [
    revenueQuery.error,
    coinsQuery.error,
    usersQuery.error,
  ]
    .filter(Boolean)
    .map((error) => normalizeApiError(error).message);
  const uniqueErrors = [...new Set(errorMessages)];

  const handleYearChange = (nextYear: number) => {
    if (nextYear === year) return;
    if (isCompleteYear(currentData, year)) {
      setPreviousSnapshot(createSnapshot(currentData));
    }
    setYear(nextYear);
  };

  const hasData =
    snapshot &&
    Object.values(snapshot.totals).some((total) => total > 0);
  const maximums: Record<MonthlyMetric, number> = {
    revenue: Math.max(0, ...(snapshot?.rows.map((row) => row.revenue) ?? [])),
    coins: Math.max(0, ...(snapshot?.rows.map((row) => row.coins) ?? [])),
    users: Math.max(0, ...(snapshot?.rows.map((row) => row.users) ?? [])),
  };
  const hasMonthlyValues =
    snapshot?.rows.some(
      (row) => row.revenue > 0 || row.coins > 0 || row.users > 0,
    ) ?? false;

  return (
    <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4 shadow-xl sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-[#362168]/50 pb-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-white">
            Monthly Overview
          </h2>
          <p className="text-[11px] text-slate-400">
            Revenue, coins, and new users
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden text-[11px] font-medium text-slate-400 sm:inline">
            Year
          </span>
          <Select
            value={String(year)}
            onValueChange={(value) => handleYearChange(Number(value))}
          >
            <SelectTrigger
              className="h-9 w-[104px]"
              aria-label="Select monthly overview year"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {YEARS.map((optionYear) => (
                <SelectItem key={optionYear} value={String(optionYear)}>
                  {optionYear}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1.5">
        {METRICS.map((metric) => {
          const queryData =
            metric.key === "revenue"
              ? revenueQuery.data?.data
              : metric.key === "coins"
                ? coinsQuery.data?.data
                : usersQuery.data?.data;
          const total = snapshot
            ? snapshot.totals[metric.key]
            : metric.total(queryData);

          return (
            <div
              key={metric.key}
              className="flex items-center gap-1.5 text-[11px]"
            >
              <span
                className="h-2 w-2 rounded-sm"
                style={{ backgroundColor: metric.color }}
              />
              <span className="font-medium text-slate-300">{metric.label}</span>
              <span className="font-semibold text-white">
                {total === undefined ? "—" : formatValue(metric.key, total)}
              </span>
            </div>
          );
        })}
      </div>

      {uniqueErrors.length > 0 && (
        <p role="alert" className="mb-2 text-xs text-rose-300">
          Unable to load all monthly statistics: {uniqueErrors.join(" ")}
        </p>
      )}

      {!snapshot && isLoading ? (
        <div
          className="grid place-items-center text-sm text-slate-400"
          style={{ height: 210 }}
          aria-live="polite"
        >
          Loading monthly overview…
        </div>
      ) : !snapshot ? (
        <p
          className="grid place-items-center text-sm text-slate-400"
          style={{ height: 210 }}
        >
          Monthly overview is unavailable.
        </p>
      ) : !hasData && !isFetching ? (
        <p
          className="grid place-items-center text-sm text-slate-400"
          style={{ height: 210 }}
        >
          No monthly data for {snapshot.year}.
        </p>
      ) : !hasMonthlyValues && !isFetching ? (
        <p
          className="grid place-items-center text-sm text-slate-400"
          style={{ height: 210 }}
        >
          Monthly values are unavailable for {snapshot.year}.
        </p>
      ) : (
        <>
          <p className="mb-1 flex min-h-4 items-center justify-between text-[10px] text-slate-500">
            <span>
              {snapshot.year} · monthly trends (each metric scaled separately)
            </span>
            {snapshot.year !== year && isFetching && (
              <span className="text-[#6DF8FB]">Loading {year}…</span>
            )}
          </p>
          <div
            className="w-full transition-opacity"
            style={{
              height: 210,
              opacity: isFetching ? 0.45 : 1,
              backgroundImage:
                "repeating-linear-gradient(to top, transparent 0, transparent 46px, rgba(54, 33, 104, 0.75) 47px, transparent 48px)",
            }}
            aria-busy={isFetching}
            role="img"
            aria-label={`Monthly revenue, coins, and new users for ${snapshot.year}. Each metric uses its own scale.`}
          >
            <div className="flex h-full items-stretch">
              {snapshot.rows.map((row) => (
                <div
                  key={row.month}
                  className="flex min-w-0 flex-1 flex-col items-center"
                >
                  <div className="flex min-h-0 w-full flex-1 items-end justify-center gap-0.5 sm:gap-1">
                    {METRICS.map((metric) => {
                      const value = row[metric.key];
                      const max = maximums[metric.key];
                      const height =
                        value > 0 && max > 0
                          ? Math.max((value / max) * 100, 1.5)
                          : 0;
                      return (
                        <div
                          key={metric.key}
                          title={`${row.month} ${metric.label}: ${formatValue(metric.key, value)}`}
                          className="w-1.5 shrink-0 rounded-t-sm transition-[height] duration-300 sm:w-2.5"
                          style={{
                            height: `${height}%`,
                            backgroundColor: metric.color,
                            boxShadow:
                              height > 0 ? `0 0 8px ${metric.color}40` : "none",
                          }}
                        />
                      );
                    })}
                  </div>
                  <span className="h-5 truncate pt-1 text-center text-[8px] text-slate-500 sm:text-[10px]">
                    {row.month}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
};

export default MonthlyOverviewChart;
