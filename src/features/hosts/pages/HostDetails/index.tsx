import React, { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Ban,
  Building2,
  Coins,
  ExternalLink,
  Flag,
  Radio,
  RefreshCw,
  ShieldCheck,
  ShieldOff,
  Users,
  Video,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import {
  useGetHostDetailsQuery,
  useGetHostEarningsQuery,
  useGetHostLivesQuery,
  useGetHostModerationQuery,
  useGetHostReportsQuery,
  useModerateHostMutation,
  useRevokeHostMutation,
  type HostEarnings,
  type HostLive,
} from "@/api/hostsApi";
import { getImageUrl } from "@/lib/getImageUrl";

type HostTab = "summary" | "lives" | "earnings" | "moderation" | "reports";
type ConfirmAction = "ban" | "suspend" | "unban" | "revoke-host";
const tabs: Array<{
  id: HostTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "summary", label: "Summary", icon: Users },
  { id: "lives", label: "Lives", icon: Video },
  { id: "earnings", label: "Earnings", icon: Coins },
  { id: "moderation", label: "Moderation", icon: ShieldCheck },
  { id: "reports", label: "Reports", icon: Flag },
];
const panelClass = "rounded-2xl border border-[#362168] bg-[#1F1142] shadow-lg";
const defaultEarningsRange = (() => {
  const to = new Date();
  const from = new Date(to);
  from.setDate(from.getDate() - 29);
  return { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) };
})();

function number(value?: number) {
  return (value ?? 0).toLocaleString();
}

function duration(seconds = 0) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function errorMessage(error: unknown) {
  if (error && typeof error === "object" && "data" in error) {
    const data = (error as { data?: { message?: string; errorType?: string } }).data;
    if (data?.errorType === "USER_NOT_BANNED")
      return "This host is no longer banned. Refresh the page and try again.";
    return data?.message || "The action could not be completed. Please try again.";
  }
  return error instanceof Error
    ? error.message
    : "The action could not be completed. Please try again.";
}

function LoadingPanel({ rows = 4 }: { rows?: number }) {
  return (
    <div className={`${panelClass} space-y-4 p-5`} aria-label="Loading host information">
      <div className="h-4 w-44 animate-pulse rounded bg-white/10" />
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="h-10 animate-pulse rounded-xl bg-white/[0.04]" />
      ))}
    </div>
  );
}

function InlineError({
  onRetry,
  label = "This information",
}: {
  onRetry: () => void;
  label?: string;
}) {
  return (
    <div role="alert" className={`${panelClass} p-8 text-center`}>
      <p className="text-sm font-semibold text-white">{label} could not be loaded</p>
      <p className="mt-1 text-xs text-slate-400">
        Check your connection or permissions, then try again.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#6DF8FB] px-4 py-2 text-xs font-bold text-[#130538]"
      >
        <RefreshCw className="h-3.5 w-3.5" /> Retry
      </button>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon: Icon,
  hint,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  hint?: string;
}) {
  return (
    <div className={`${panelClass} p-4`}>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs text-slate-400">{label}</span>
        <Icon className="h-4 w-4 text-[#6DF8FB]" />
      </div>
      <div className="text-xl font-bold text-white">{value}</div>
      {hint && <div className="mt-1 text-[11px] text-slate-500">{hint}</div>}
    </div>
  );
}

function SectionPagination({
  page,
  totalPages,
  total,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
}) {
  if (total <= 20) return null;
  return (
    <div className="flex items-center justify-between border-t border-[#362168] px-5 py-3 text-xs text-slate-400">
      <span>
        Page {page} of {totalPages}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-[#362168] px-3 py-1.5 disabled:opacity-40"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-[#362168] px-3 py-1.5 disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}

function LiveHistory({ lives }: { lives: HostLive[] }) {
  if (!lives.length)
    return (
      <div className="py-12 text-center text-xs text-slate-400">
        No live sessions recorded for this host.
      </div>
    );
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[700px] text-left text-xs">
        <thead>
          <tr className="text-[10px] uppercase tracking-wider text-slate-500">
            <th className="px-5 py-3">Broadcast</th>
            <th className="px-5 py-3">Status</th>
            <th className="px-5 py-3">Duration</th>
            <th className="px-5 py-3">Views</th>
            <th className="px-5 py-3">Gift coins</th>
            <th className="px-5 py-3">Started</th>
          </tr>
        </thead>
        <tbody>
          {lives.map((live) => (
            <tr key={live.liveId} className="border-t border-[#362168]/60 hover:bg-white/[0.025]">
              <td className="px-5 py-4">
                <Link
                  to={`/live-streams/${live.liveId}`}
                  className="font-semibold text-white hover:text-[#6DF8FB]"
                >
                  {live.title || "Untitled live"} <ExternalLink className="ml-1 inline h-3 w-3" />
                </Link>
                <div className="mt-1 text-[10px] text-slate-500">
                  {number(live.totalViews)} total views · {number(live.peakViewers)} peak viewers
                </div>
              </td>
              <td className="px-5 py-4">
                <span
                  className={`rounded-full px-2 py-1 text-[10px] font-semibold ${live.status === "LIVE" ? "bg-rose-500/10 text-rose-300" : "bg-slate-500/10 text-slate-300"}`}
                >
                  {live.status}
                </span>
              </td>
              <td className="px-5 py-4 text-slate-300">{duration(live.durationSeconds)}</td>
              <td className="px-5 py-4 text-slate-300">{number(live.totalViews)}</td>
              <td className="px-5 py-4 text-slate-300">{number(live.giftCoins)}</td>
              <td className="px-5 py-4 text-slate-400">
                {live.startedAt ? new Date(live.startedAt).toLocaleString() : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EarningsPanel({
  earnings,
  range,
  onRangeChange,
}: {
  earnings: HostEarnings;
  range: { from: string; to: string };
  onRangeChange: (range: { from: string; to: string }) => void;
}) {
  const dailyRows = useMemo(() => {
    const values = new Map(earnings.byDay.map((entry) => [entry.date.slice(0, 10), entry.coins]));
    const rows: Array<{ date: string; coins: number }> = [];
    const cursor = new Date(`${range.from}T00:00:00`);
    const end = new Date(`${range.to}T00:00:00`);
    while (cursor <= end && rows.length < 366) {
      const date = cursor.toISOString().slice(0, 10);
      rows.push({ date, coins: values.get(date) ?? 0 });
      cursor.setDate(cursor.getDate() + 1);
    }
    return rows;
  }, [earnings.byDay, range.from, range.to]);
  const max = Math.max(1, ...dailyRows.map((entry) => entry.coins));
  return (
    <div className="space-y-4">
      <div className={`${panelClass} flex flex-wrap items-end justify-between gap-4 p-5`}>
        <div>
          <p className="text-xs text-slate-400">Earnings in selected period</p>
          <p className="mt-1 text-2xl font-bold text-white">
            {number(earnings.totalCoins)}{" "}
            <span className="text-sm font-medium text-[#6DF8FB]">coins</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <label className="space-y-1 text-[10px] text-slate-400">
            From
            <input
              aria-label="Earnings from date"
              type="date"
              value={range.from}
              max={range.to}
              onChange={(event) => onRangeChange({ ...range, from: event.target.value })}
              className="mt-1 block rounded-lg border border-[#362168] bg-[#130538] px-2 py-1.5 text-xs text-white"
            />
          </label>
          <label className="space-y-1 text-[10px] text-slate-400">
            To
            <input
              aria-label="Earnings to date"
              type="date"
              value={range.to}
              min={range.from}
              onChange={(event) => onRangeChange({ ...range, to: event.target.value })}
              className="mt-1 block rounded-lg border border-[#362168] bg-[#130538] px-2 py-1.5 text-xs text-white"
            />
          </label>
        </div>
      </div>
      <div className={`${panelClass} p-5`}>
        <h2 className="mb-5 text-sm font-bold text-white">Daily earnings</h2>
        {dailyRows.length ? (
          <div className="flex h-48 items-end gap-1 overflow-x-auto border-b border-l border-[#362168] px-2">
            {dailyRows.map((entry) => (
              <div
                key={entry.date}
                title={`${entry.date}: ${number(entry.coins)} coins`}
                className="group flex h-full min-w-[12px] flex-1 items-end justify-center"
              >
                <div
                  className="w-full max-w-8 rounded-t bg-gradient-to-t from-[#6DF8FB]/40 to-[#6DF8FB]"
                  style={{ height: `${Math.max(entry.coins ? 5 : 1, (entry.coins / max) * 100)}%` }}
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-xs text-slate-400">
            No earnings in this date range.
          </p>
        )}
        <div className="mt-3 flex justify-between text-[10px] text-slate-500">
          <span>{dailyRows[0]?.date}</span>
          <span>{dailyRows[dailyRows.length - 1]?.date}</span>
        </div>
      </div>
      <div className={`${panelClass} overflow-hidden`}>
        <div className="border-b border-[#362168] px-5 py-4">
          <h2 className="text-sm font-bold text-white">Earnings by type</h2>
        </div>
        {earnings.byType.length === 0 ? (
          <p className="p-6 text-center text-xs text-slate-400">
            No earning activity in this period.
          </p>
        ) : (
          earnings.byType.map((item) => (
            <div
              key={item.type}
              className="flex items-center justify-between border-b border-[#362168]/50 px-5 py-3 last:border-0"
            >
              <span className="text-xs text-slate-300">{item.type.replaceAll("_", " ")}</span>
              <span className="text-xs font-semibold text-white">
                {number(item.coins)} coins{" "}
                <span className="font-normal text-slate-500">
                  · {number(item.count)} transactions
                </span>
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function ConfirmationDialog({
  action,
  hostName,
  saving,
  onCancel,
  onConfirm,
}: {
  action: ConfirmAction;
  hostName: string;
  saving: boolean;
  onCancel: () => void;
  onConfirm: (reason: string, durationDays?: number) => void;
}) {
  const [reason, setReason] = useState("");
  const [durationDays, setDurationDays] = useState(3);
  const revoke = action === "revoke-host";
  const unban = action === "unban";
  const title = revoke
    ? "Remove host status?"
    : unban
      ? "Unban this host?"
      : action === "suspend"
        ? "Suspend host?"
        : "Ban host?";
  const description = revoke
    ? `${hostName} will lose host status, be removed from their agency and any active live or party room will be closed.`
    : unban
      ? `${hostName} will be allowed to use the account again.`
      : `${hostName}'s active live will be ended. Add a clear reason to the moderation record.`;
  const valid = unban
    ? reason.length === 0 || reason.trim().length >= 3
    : reason.trim().length >= 3;
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
      role="presentation"
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="host-action-title"
        onSubmit={(event) => {
          event.preventDefault();
          if (valid) onConfirm(reason.trim(), action === "suspend" ? durationDays : undefined);
        }}
        className="w-full max-w-md rounded-2xl border border-[#49317B] bg-[#1F1142] p-6 shadow-2xl"
      >
        <h2 id="host-action-title" className="text-lg font-bold text-white">
          {title}
        </h2>
        <p className="mt-2 text-xs leading-5 text-slate-400">{description}</p>
        <label className="mt-5 block text-xs font-semibold text-slate-300">
          Reason {unban && <span className="font-normal text-slate-500">(optional)</span>}
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            minLength={unban ? undefined : 3}
            maxLength={500}
            required={!unban}
            rows={3}
            className="mt-2 w-full resize-y rounded-xl border border-[#362168] bg-[#130538] px-3 py-2 text-xs text-white outline-none focus:border-[#6DF8FB]"
            placeholder={unban ? "Reason for restoring access…" : "At least 3 characters"}
          />
        </label>
        {action === "suspend" && (
          <label className="mt-4 block text-xs font-semibold text-slate-300">
            Duration (days)
            <input
              type="number"
              min={1}
              max={365}
              required
              value={durationDays}
              onChange={(event) => setDurationDays(Number(event.target.value))}
              className="mt-2 block w-28 rounded-xl border border-[#362168] bg-[#130538] px-3 py-2 text-xs text-white outline-none focus:border-[#6DF8FB]"
            />
          </label>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={onCancel}
            className="rounded-xl border border-[#362168] px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={
              saving || !valid || (action === "suspend" && (durationDays < 1 || durationDays > 365))
            }
            className={`rounded-xl px-4 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 ${revoke || action === "ban" ? "bg-rose-600 hover:bg-rose-500" : action === "suspend" ? "bg-amber-600 hover:bg-amber-500" : "bg-emerald-600 hover:bg-emerald-500"}`}
          >
            {saving
              ? "Processing…"
              : revoke
                ? "Remove host"
                : unban
                  ? "Unban host"
                  : action === "suspend"
                    ? "Suspend host"
                    : "Ban host"}
          </button>
        </div>
      </form>
    </div>
  );
}

export const HostDetailsPage: React.FC = () => {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get("tab") || "summary") as HostTab;
  const selectedTab = tabs.some((tab) => tab.id === activeTab) ? activeTab : "summary";
  const [action, setAction] = useState<ConfirmAction | null>(null);
  const [livePage, setLivePage] = useState(1);
  const [reportPage, setReportPage] = useState(1);
  const [moderateHost, { isLoading: isModerating }] = useModerateHostMutation();
  const [revokeHost, { isLoading: isRevoking }] = useRevokeHostMutation();
  const { data: details, isLoading, isError, refetch } = useGetHostDetailsQuery(id, { skip: !id });

  const [range, setRange] = useState(defaultEarningsRange);
  const lives = useGetHostLivesQuery(
    { id, status: "all", page: livePage, limit: 20 },
    { skip: selectedTab !== "lives" || !id }
  );
  const earnings = useGetHostEarningsQuery(
    { id, ...range },
    { skip: selectedTab !== "earnings" || !id }
  );
  const moderation = useGetHostModerationQuery(id, { skip: selectedTab !== "moderation" || !id });
  const reports = useGetHostReportsQuery(
    { id, page: reportPage, limit: 20 },
    { skip: selectedTab !== "reports" || !id }
  );

  const host = details?.host;
  const changeTab = (tab: HostTab) =>
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (tab === "summary") next.delete("tab");
      else next.set("tab", tab);
      return next;
    });

  const handleAction = async (reason: string, durationDays?: number) => {
    if (!host || !action) return;
    try {
      if (action === "revoke-host") {
        await revokeHost({ id, reason }).unwrap();
        toast.success(`${host.name} no longer has host status.`);
        setAction(null);
        navigate("/hosts");
        return;
      }
      await moderateHost({ id, action, reason: reason || undefined, durationDays }).unwrap();
      toast.success(
        action === "unban"
          ? "Host unbanned successfully."
          : action === "suspend"
            ? "Host suspended successfully."
            : "Host banned successfully."
      );
      setAction(null);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  if (isLoading)
    return (
      <main className="space-y-5">
        <div className={`${panelClass} flex items-center gap-4 p-5`}>
          <div className="h-14 w-14 animate-pulse rounded-2xl bg-white/10" />
          <div className="space-y-2">
            <div className="h-4 w-40 animate-pulse rounded bg-white/10" />
            <div className="h-3 w-56 animate-pulse rounded bg-white/5" />
          </div>
        </div>
        <LoadingPanel rows={6} />
      </main>
    );
  if (isError || !host)
    return (
      <main className="space-y-4">
        <Link
          to="/hosts"
          className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to hosts
        </Link>
        <InlineError onRetry={() => refetch()} label="Host details" />
      </main>
    );

  const suspended = host.isBanned && host.banType === "TEMPORARY";
  const liveStats = details.stats.lives;
  const earningsStats = details.stats.earnings;
  const topEarning = Object.entries(earningsStats.byType).sort(
    (a, b) => b[1].coins - a[1].coins
  )[0];

  return (
    <main className="space-y-6">
      <Link
        to="/hosts"
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-[#6DF8FB]"
      >
        <ArrowLeft className="h-4 w-4" /> Hosts
      </Link>
      <header
        className={`${panelClass} flex flex-col gap-5 p-5 lg:flex-row lg:items-center lg:justify-between`}
      >
        <div className="flex min-w-0 items-center gap-4">
          {host.profile ? (
            <img
              src={getImageUrl(host.profile)}
              alt=""
              className="h-16 w-16 rounded-2xl border border-[#362168] object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#130538] text-slate-500">
              <Users className="h-6 w-6" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-xl font-bold text-white">{host.name}</h1>
              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${host.isBanned ? (suspended ? "bg-amber-500/10 text-amber-300" : "bg-rose-500/10 text-rose-300") : "bg-emerald-500/10 text-emerald-300"}`}
              >
                {suspended ? "Suspended" : host.isBanned ? "Banned" : "Active"}
              </span>
              {host.hostLive && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-1 text-[10px] font-semibold text-rose-300">
                  <Radio className="h-3 w-3" /> Live now
                </span>
              )}
            </div>
            <p className="mt-1 truncate text-xs text-slate-400">
              {host.email || host.contact || "No contact details"}{" "}
              <span className="mx-1.5 text-slate-600">·</span> Level {host.hostLevel}{" "}
              <span className="mx-1.5 text-slate-600">·</span> ID {host._id}
            </p>
            {suspended && host.bannedUntil && (
              <p className="mt-1 text-[11px] text-amber-300">
                Suspended until {new Date(host.bannedUntil).toLocaleString()}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {host.isBanned ? (
            <button
              type="button"
              onClick={() => setAction("unban")}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Unban
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setAction("suspend")}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
              >
                <ShieldOff className="h-3.5 w-3.5" /> Suspend
              </button>
              <button
                type="button"
                onClick={() => setAction("ban")}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
              >
                <Ban className="h-3.5 w-3.5" /> Ban
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setAction("revoke-host")}
            className="rounded-xl border border-[#362168] px-3 py-2 text-xs font-semibold text-slate-300 hover:border-rose-500/40 hover:text-rose-300"
          >
            Remove host
          </button>
        </div>
      </header>

      {details.currentLive && (
        <section
          className={`${panelClass} flex flex-wrap items-center justify-between gap-3 border-rose-500/30 p-4`}
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300">
              <Radio className="h-4 w-4 animate-pulse" />
            </span>
            <div>
              <p className="text-xs font-bold text-white">
                Currently live: {details.currentLive.title}
              </p>
              <p className="mt-1 text-[10px] text-slate-400">
                Started {new Date(details.currentLive.startedAt).toLocaleString()}
              </p>
            </div>
          </div>
          <Link
            to={`/live-streams/${details.currentLive.liveId}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#6DF8FB] hover:underline"
          >
            View live <ExternalLink className="h-3 w-3" />
          </Link>
        </section>
      )}

      <nav
        className="flex gap-1 overflow-x-auto border-b border-[#362168]"
        aria-label="Host details tabs"
      >
        {tabs.map(({ id: tab, label, icon: Icon }) => (
          <button
            key={tab}
            type="button"
            aria-current={selectedTab === tab ? "page" : undefined}
            onClick={() => changeTab(tab)}
            className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${selectedTab === tab ? "border-[#6DF8FB] text-[#6DF8FB]" : "border-transparent text-slate-400 hover:text-white"}`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
            {tab === "reports" && details.stats.reports.PENDING > 0 && (
              <span className="rounded-full bg-rose-500/15 px-1.5 py-0.5 text-[9px] text-rose-300">
                {details.stats.reports.PENDING}
              </span>
            )}
          </button>
        ))}
      </nav>

      {selectedTab === "summary" && (
        <div className="space-y-5">
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <SummaryCard
              label="Total lives"
              value={number(liveStats.total)}
              icon={Video}
              hint={`${duration(liveStats.totalSeconds)} streamed`}
            />
            <SummaryCard
              label="Live views"
              value={number(liveStats.totalViews)}
              icon={Users}
              hint={`${number(liveStats.giftCoins)} gift coins`}
            />
            <SummaryCard
              label="Calls received"
              value={number(details.stats.calls.received)}
              icon={Radio}
              hint={`${number(details.stats.calls.answered)} answered · ${number(details.stats.calls.billedMinutes)} billed min`}
            />
            <SummaryCard
              label="Total earnings"
              value={`${number(earningsStats.totalCoins)} coins`}
              icon={Wallet}
              hint={
                topEarning ? `Top source: ${topEarning[0].replaceAll("_", " ")}` : "No earnings yet"
              }
            />
            <SummaryCard
              label="Pending reports"
              value={number(details.stats.reports.PENDING)}
              icon={Flag}
              hint={`${number(details.stats.reports.total)} total reports`}
            />
          </section>
          <div className="grid gap-4 lg:grid-cols-2">
            <section className={`${panelClass} p-5`}>
              <h2 className="mb-4 text-sm font-bold text-white">Host profile</h2>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-xs">
                <div>
                  <dt className="text-slate-500">Email</dt>
                  <dd className="mt-1 break-all text-slate-200">{host.email || "—"}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Phone</dt>
                  <dd className="mt-1 text-slate-200">{host.contact || "—"}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Gender</dt>
                  <dd className="mt-1 capitalize text-slate-200">
                    {host.gender?.toLowerCase() || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Country / location</dt>
                  <dd className="mt-1 text-slate-200">
                    {[host.country, host.location].filter(Boolean).join(" · ") || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Host since</dt>
                  <dd className="mt-1 text-slate-200">
                    {host.createdAt ? new Date(host.createdAt).toLocaleDateString() : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Call rate</dt>
                  <dd className="mt-1 text-slate-200">
                    {host.callRate == null ? "—" : `${number(host.callRate)} diamonds/min`}
                  </dd>
                </div>
              </dl>
            </section>
            <section className={`${panelClass} p-5`}>
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-white">
                <Building2 className="h-4 w-4 text-fuchsia-300" />
                Agency affiliation
              </h2>
              {details.agency ? (
                <>
                  <p className="text-sm font-semibold text-white">{details.agency.name}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Status: {details.agency.status || "—"}
                  </p>
                  {details.agency.joinedAt && (
                    <p className="mt-1 text-xs text-slate-400">
                      Joined {new Date(details.agency.joinedAt).toLocaleDateString()}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-xs text-slate-400">
                  This host is not currently affiliated with an agency.
                </p>
              )}
            </section>
          </div>
        </div>
      )}

      {selectedTab === "lives" &&
        (lives.isLoading ? (
          <LoadingPanel />
        ) : lives.isError ? (
          <InlineError onRetry={() => lives.refetch()} label="Live history" />
        ) : (
          <section className={`${panelClass} overflow-hidden`}>
            <div className="border-b border-[#362168] px-5 py-4">
              <h2 className="text-sm font-bold text-white">Live history</h2>
              <p className="mt-1 text-[11px] text-slate-400">
                {number(lives.data?.pagination.total)} sessions
              </p>
            </div>
            <LiveHistory lives={lives.data?.data ?? []} />
            <SectionPagination
              page={lives.data?.pagination.page ?? 1}
              totalPages={lives.data?.pagination.totalPage ?? 1}
              total={lives.data?.pagination.total ?? 0}
              onPageChange={setLivePage}
            />
          </section>
        ))}
      {selectedTab === "earnings" &&
        (earnings.isLoading ? (
          <LoadingPanel rows={5} />
        ) : earnings.isError ? (
          <InlineError onRetry={() => earnings.refetch()} label="Earnings" />
        ) : earnings.data ? (
          <EarningsPanel earnings={earnings.data} range={range} onRangeChange={setRange} />
        ) : null)}
      {selectedTab === "moderation" &&
        (moderation.isLoading ? (
          <LoadingPanel />
        ) : moderation.isError ? (
          <InlineError onRetry={() => moderation.refetch()} label="Moderation history" />
        ) : (
          <section className={`${panelClass} overflow-hidden`}>
            <div className="border-b border-[#362168] px-5 py-4">
              <h2 className="text-sm font-bold text-white">Moderation history</h2>
            </div>
            {!moderation.data?.length ? (
              <p className="py-12 text-center text-xs text-slate-400">
                No moderation actions recorded.
              </p>
            ) : (
              moderation.data.map((entry) => (
                <article
                  key={entry._id}
                  className="flex flex-col justify-between gap-2 border-b border-[#362168]/50 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-1 text-[9px] font-bold ${entry.action === "UNBAN" ? "bg-emerald-500/10 text-emerald-300" : entry.action === "HOST_REVOKED" ? "bg-violet-500/10 text-violet-300" : "bg-rose-500/10 text-rose-300"}`}
                      >
                        {entry.action.replaceAll("_", " ")}
                      </span>
                      {entry.durationDays && (
                        <span className="text-[10px] text-slate-500">
                          {entry.durationDays} days
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-slate-300">
                      {entry.reason || "No reason recorded"}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500">
                      By {entry.by?.name || entry.by?.email || "Admin"}
                    </p>
                  </div>
                  <time className="text-[11px] text-slate-500">
                    {new Date(entry.createdAt).toLocaleString()}
                  </time>
                </article>
              ))
            )}
          </section>
        ))}
      {selectedTab === "reports" &&
        (reports.isLoading ? (
          <LoadingPanel />
        ) : reports.isError ? (
          <InlineError onRetry={() => reports.refetch()} label="Host reports" />
        ) : (
          <section className={`${panelClass} overflow-hidden`}>
            <div className="border-b border-[#362168] px-5 py-4">
              <h2 className="text-sm font-bold text-white">Reports about this host</h2>
              <p className="mt-1 text-[11px] text-slate-400">
                {number(reports.data?.pagination.total)} reports
              </p>
            </div>
            {!reports.data?.data.length ? (
              <p className="py-12 text-center text-xs text-slate-400">
                No reports found for this host.
              </p>
            ) : (
              reports.data.data.map((report) => (
                <article
                  key={report.reportId}
                  className="flex flex-col justify-between gap-3 border-b border-[#362168]/50 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-rose-500/10 px-2 py-1 text-[9px] font-semibold text-rose-300">
                        {report.reason.replaceAll("_", " ")}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {report.targetType.replaceAll("_", " ")}
                      </span>
                      <span className="rounded-full bg-white/5 px-2 py-1 text-[9px] text-slate-300">
                        {report.status}
                      </span>
                    </div>
                    {report.description && (
                      <p className="mt-2 truncate text-xs text-slate-300">{report.description}</p>
                    )}
                    <p className="mt-1 text-[10px] text-slate-500">
                      Reported by {report.reporter?.name || "User"} ·{" "}
                      {new Date(report.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <Link
                    to={`/reports?reportedUserId=${encodeURIComponent(host._id)}`}
                    className="shrink-0 text-[11px] font-semibold text-[#6DF8FB] hover:underline"
                  >
                    Open reports
                  </Link>
                </article>
              ))
            )}
            <SectionPagination
              page={reports.data?.pagination.page ?? 1}
              totalPages={reports.data?.pagination.totalPage ?? 1}
              total={reports.data?.pagination.total ?? 0}
              onPageChange={setReportPage}
            />
          </section>
        ))}

      {action && (
        <ConfirmationDialog
          action={action}
          hostName={host.name}
          saving={isModerating || isRevoking}
          onCancel={() => setAction(null)}
          onConfirm={handleAction}
        />
      )}
    </main>
  );
};

export default HostDetailsPage;
