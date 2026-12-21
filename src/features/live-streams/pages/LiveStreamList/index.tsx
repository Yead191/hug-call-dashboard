import React, { useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { AlertTriangle, CalendarDays, Eye, Radio, Search, StopCircle, Users } from "lucide-react";
import { toast } from "sonner";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { formatNumber } from "@/lib/formatters";
import { getImageUrl } from "@/lib/getImageUrl";
import { EndLiveDialog } from "../../components/EndLiveDialog";
import {
  DashboardLive,
  DashboardLiveListParams,
  DashboardLiveStatus,
  getDashboardPagination,
  useEndDashboardLiveMutation,
  useGetDashboardLivesQuery,
  useGetDashboardLiveStatsQuery,
} from "../../liveStreamsDashboardApi";

type StatusFilter = NonNullable<DashboardLiveListParams["status"]>;

const STATUSES: StatusFilter[] = ["all", "LIVE", "ENDED", "FAILED"];

function getErrorMessage(error: unknown): string {
  if (error && typeof error === "object" && "data" in error) {
    const data = (error as { data?: { message?: string } }).data;
    if (data?.message) return data.message;
  }
  return "Unable to load live stream data. Please try again.";
}

function isActive(status: DashboardLiveStatus): boolean {
  return status === "LIVE" || status === "ENDING" || status === "FINALIZING";
}

function displayStatus(status: DashboardLiveStatus): string {
  if (status === "ENDING" || status === "FINALIZING") return "ENDING...";
  return status;
}

function liveStatusLabel(live: DashboardLive): string {
  if (live.status !== "LIVE" || !live.paused) return displayStatus(live.status);
  if (live.pauseReason === "CALL") return "On hold (host on a call)";
  if (live.pauseReason === "HOST") return "Paused by host";
  return "On hold";
}

const PremiumSkeleton = () => (
  <div className="space-y-4 animate-pulse" aria-label="Loading live streams">
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="h-24 rounded-2xl border border-[#362168] bg-[#1F1142] p-4">
          <div className="h-3 w-24 rounded bg-[#362168]" />
          <div className="mt-4 h-6 w-16 rounded bg-[#362168]" />
        </div>
      ))}
    </div>
    <div className="h-14 rounded-2xl border border-[#362168] bg-[#1F1142]" />
    <div className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4">
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 border-b border-[#362168]/60 py-5 last:border-0"
        >
          <div className="h-10 w-16 rounded-lg bg-[#362168]" />
          <div className="h-3 flex-1 rounded bg-[#362168]" />
          <div className="h-3 w-20 rounded bg-[#362168]" />
          <div className="h-3 w-16 rounded bg-[#362168]" />
        </div>
      ))}
    </div>
  </div>
);

const StatCard = ({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
}) => (
  <div className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4 shadow-lg">
    <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-400">
      {label}
      <Icon className="h-4 w-4 text-[#6DF8FB]" />
    </div>
    <div className="mt-3 text-2xl font-black text-white">{value}</div>
  </div>
);

function LiveRow({ live, onEnd }: { live: DashboardLive; onEnd: (live: DashboardLive) => void }) {
  const navigate = useNavigate();
  const active = isActive(live.status);
  const isPaused = live.status === "LIVE" && Boolean(live.paused);

  return (
    <tr
      className="cursor-pointer border-b border-[#362168]/60 text-slate-300 transition hover:bg-[#2A1A50]/50"
      onClick={() => navigate(`/live-streams/${live.liveId}`)}
    >
      <td className="px-4 py-3">
        <div className="flex min-w-[220px] items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#130538] text-[#6DF8FB]">
            <Radio className={active && !isPaused ? "h-4 w-4 animate-pulse" : "h-4 w-4"} />
          </div>
          <div className="min-w-0">
            <div className="max-w-[260px] truncate font-bold text-white">
              {live.title || "Untitled live"}
            </div>
            <div className="text-[10px] text-slate-500">{live.liveId}</div>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2 whitespace-nowrap">
          {live.host.profile ? (
            <img className="h-8 w-8 rounded-full object-cover" src={getImageUrl(live.host.profile)} alt="" />
          ) : (
            <span className="h-8 w-8 rounded-full bg-[#362168]" />
          )}
          <div>
            <div className="font-semibold text-white">{live.host.name || "Unknown host"}</div>
            <div className="text-[10px] text-slate-400">
              {live.host.hostLevel != null ? `Level ${live.host.hostLevel}` : live.host.email || ""}
            </div>
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap px-4 py-3">
        <span className="inline-flex items-center gap-1.5 font-semibold text-white">
          <Users className="h-3.5 w-3.5 text-[#6DF8FB]" /> {formatNumber(live.viewerCount || 0)}
        </span>
        <div className="mt-1 text-[10px] text-slate-500">
          Peak {formatNumber(live.peakViewers || 0)}
        </div>
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-white">
        {formatNumber(live.giftCoins || 0)}
      </td>
      <td className="whitespace-nowrap px-4 py-3">
        <span
          className={`rounded-full border px-2 py-1 text-[10px] font-bold ${
            isPaused
              ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
              : active
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : live.status === "FAILED"
                ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                : "border-slate-500/30 bg-slate-500/10 text-slate-300"
          }`}
        >
          {liveStatusLabel(live)}
        </span>
        {live.hostConnected === false && active && (
          <div className="mt-1 text-[10px] text-amber-300">Host disconnected</div>
        )}
      </td>
      <td
        className="whitespace-nowrap px-4 py-3 text-right"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => navigate(`/live-streams/${live.liveId}`)}
          className="mr-1 rounded-lg p-2 text-slate-400 hover:bg-[#362168] hover:text-white"
          title="View details"
        >
          <Eye className="h-4 w-4" />
        </button>
        {active && (
          <button
            type="button"
            onClick={() => onEnd(live)}
            className="rounded-lg p-2 text-rose-300 hover:bg-rose-500/15"
            title="End live"
          >
            <StopCircle className="h-4 w-4" />
          </button>
        )}
        {live.pendingReports > 0 && (
          <span
            className="ml-1 inline-flex items-center gap-1 text-[10px] text-rose-300"
            title="Pending reports"
          >
            <AlertTriangle className="h-3.5 w-3.5" /> {live.pendingReports}
          </span>
        )}
      </td>
    </tr>
  );
}

export const LiveStreamListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [liveToEnd, setLiveToEnd] = useState<DashboardLive | null>(null);
  const [endError, setEndError] = useState("");
  const [endLive, { isLoading: isEnding }] = useEndDashboardLiveMutation();

  const search = searchParams.get("search") || "";
  const status = (
    STATUSES.includes(searchParams.get("status") as StatusFilter)
      ? searchParams.get("status")
      : "all"
  ) as StatusFilter;
  const hostId = searchParams.get("hostId") || "";
  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 20));
  const params = useMemo<DashboardLiveListParams>(
    () => ({
      status,
      searchTerm: search.trim() || undefined,
      hostId: hostId.trim() || undefined,
      from: from || undefined,
      to: to || undefined,
      page,
      limit,
    }),
    [status, search, hostId, from, to, page, limit]
  );
  const isLiveTab = status === "LIVE";
  const livesQuery = useGetDashboardLivesQuery(params, {
    pollingInterval: isLiveTab ? 7000 : 0,
    refetchOnMountOrArgChange: true,
  });
  const statsQuery = useGetDashboardLiveStatsQuery(undefined, { pollingInterval: 7000 });

  const updateParams = (patch: Record<string, string | number | undefined>) => {
    setSearchParams((previous) => {
      Object.entries(patch).forEach(([key, value]) => {
        if (value === undefined || value === "") previous.delete(key);
        else previous.set(key, String(value));
      });
      return previous;
    });
  };
  const stats = statsQuery.data?.data;
  const pagination = getDashboardPagination(livesQuery.data);

  const confirmEnd = async (reason?: string) => {
    if (!liveToEnd) return;
    try {
      await endLive({ liveId: liveToEnd.liveId, reason }).unwrap();
      toast.success(`Live “${liveToEnd.title}” ended successfully.`);
      setLiveToEnd(null);
      setEndError("");
    } catch (error) {
      const message = getErrorMessage(error);
      setEndError(message);
      toast.error(message);
    }
  };

  if (livesQuery.isLoading && !livesQuery.data) return <PremiumSkeleton />;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-white">Live Stream Management</h1>
        <p className="mt-1 text-xs text-slate-400">
          Monitor broadcasts, viewers, gifts, and reports in real time.
        </p>
      </header>

      {statsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(statsQuery.error)}
          onRetry={() => statsQuery.refetch()}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          <StatCard label="Live now" value={formatNumber(stats?.liveNow || 0)} icon={Radio} />
          <StatCard label="Viewers now" value={formatNumber(stats?.viewersNow || 0)} icon={Users} />
          <StatCard
            label="Lives today"
            value={formatNumber(stats?.livesToday || 0)}
            icon={CalendarDays}
          />
          <StatCard label="Total lives" value={formatNumber(stats?.totalLives || 0)} icon={Radio} />
          <StatCard
            label="Gift coins today"
            value={formatNumber(stats?.giftCoinsToday || 0)}
            icon={Eye}
          />
          <StatCard
            label="Pending reports"
            value={formatNumber(stats?.pendingReports || 0)}
            icon={AlertTriangle}
          />
        </div>
      )}

      <section className="space-y-4">
        <div className="flex gap-2 overflow-x-auto border-b border-[#362168]">
          {STATUSES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => updateParams({ status: item === "all" ? undefined : item, page: 1 })}
              className={`shrink-0 border-b-2 px-4 py-2.5 text-xs font-bold ${
                item === status
                  ? "border-[#6DF8FB] text-[#6DF8FB]"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              {item === "all" ? "All lives" : item === "LIVE" ? "Live now" : item}
            </button>
          ))}
        </div>

        <div className="grid gap-3 rounded-2xl border border-[#362168] bg-[#1F1142] p-4 sm:grid-cols-2 xl:grid-cols-5">
          <label className="relative sm:col-span-2 xl:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(event) => updateParams({ search: event.target.value, page: 1 })}
              placeholder="Search title or host"
              className="w-full rounded-xl border border-[#362168] bg-[#130538] py-2.5 pl-10 pr-3 text-xs text-white outline-none focus:border-[#6DF8FB]"
            />
          </label>
          <input
            value={hostId}
            onChange={(event) => updateParams({ hostId: event.target.value, page: 1 })}
            placeholder="Host ID"
            aria-label="Filter by host ID"
            className="rounded-xl border border-[#362168] bg-[#130538] px-3 py-2.5 text-xs text-white outline-none focus:border-[#6DF8FB]"
          />
          <input
            type="date"
            value={from}
            onChange={(event) => updateParams({ from: event.target.value, page: 1 })}
            aria-label="From date"
            className="rounded-xl border border-[#362168] bg-[#130538] px-3 py-2.5 text-xs text-white outline-none focus:border-[#6DF8FB]"
          />
          <input
            type="date"
            value={to}
            onChange={(event) => updateParams({ to: event.target.value, page: 1 })}
            aria-label="To date"
            className="rounded-xl border border-[#362168] bg-[#130538] px-3 py-2.5 text-xs text-white outline-none focus:border-[#6DF8FB]"
          />
        </div>

        {livesQuery.isError ? (
          <ErrorState
            message={getErrorMessage(livesQuery.error)}
            onRetry={() => livesQuery.refetch()}
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl">
            {livesQuery.isFetching && livesQuery.data && (
              <div className="h-0.5 animate-pulse bg-[#6DF8FB]" aria-label="Refreshing results" />
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#130538]/70 text-[10px] uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Live</th>
                    <th className="px-4 py-3">Host</th>
                    <th className="px-4 py-3">Viewers</th>
                    <th className="px-4 py-3">Gift coins</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(livesQuery.data?.data || []).map((live) => (
                    <LiveRow
                      key={live.liveId}
                      live={live}
                      onEnd={(selected) => {
                        setLiveToEnd(selected);
                        setEndError("");
                      }}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            {livesQuery.data?.data.length === 0 && (
              <EmptyState
                title="No live streams found"
                description="Try changing your status, search, or date filters."
              />
            )}
            <DataTablePagination
              meta={pagination}
              onPageChange={(nextPage) => updateParams({ page: nextPage })}
              onLimitChange={(nextLimit) => updateParams({ limit: nextLimit, page: 1 })}
              disabled={livesQuery.isFetching}
            />
          </div>
        )}
      </section>

      <EndLiveDialog
        key={`${Boolean(liveToEnd)}-${liveToEnd?.liveId || ""}`}
        open={Boolean(liveToEnd)}
        title={liveToEnd?.title || "this live"}
        isLoading={isEnding}
        error={endError}
        onClose={() => {
          setLiveToEnd(null);
          setEndError("");
        }}
        onConfirm={confirmEnd}
      />
    </div>
  );
};

export default LiveStreamListPage;
