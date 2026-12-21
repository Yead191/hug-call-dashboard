import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Building2, Radio, Search, Users, UserRound, ShieldBan, Clock3, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import { useGetHostsQuery, useGetHostsStatsQuery, type DashboardHost, type HostSortBy, type HostStatusFilter } from "@/api/hostsApi";
import { getImageUrl } from "@/lib/getImageUrl";

const panelClass = "rounded-2xl border border-[#362168] bg-[#1F1142] shadow-lg";
const inputClass = "rounded-xl border border-[#362168] bg-[#130538] px-3 py-2 text-xs text-white outline-none transition-colors focus:border-[#6DF8FB]";

function formatNumber(value?: number) {
  return (value ?? 0).toLocaleString();
}

function hostStatus(host: DashboardHost) {
  if (!host.isBanned) return "Active";
  return host.banType === "TEMPORARY" ? "Suspended" : "Banned";
}

function StatCard({ title, value, icon: Icon, tone, loading }: {
  title: string;
  value?: number;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
  loading: boolean;
}) {
  return (
    <div className={`${panelClass} p-4`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs text-slate-400">{title}</span>
        <span className={`flex h-8 w-8 items-center justify-center rounded-xl border ${tone}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      {loading ? (
        <div className="h-7 w-16 animate-pulse rounded bg-white/10" />
      ) : (
        <div className="text-2xl font-bold text-white">{formatNumber(value)}</div>
      )}
    </div>
  );
}

function HostRowsSkeleton() {
  return (
    <div className="divide-y divide-[#362168]/60">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="flex items-center gap-4 px-5 py-4">
          <div className="h-10 w-10 animate-pulse rounded-xl bg-white/10" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-36 animate-pulse rounded bg-white/10" />
            <div className="h-2.5 w-52 animate-pulse rounded bg-white/5" />
          </div>
          <div className="hidden h-3 w-24 animate-pulse rounded bg-white/10 sm:block" />
          <div className="hidden h-6 w-16 animate-pulse rounded-full bg-white/10 md:block" />
        </div>
      ))}
    </div>
  );
}

function HostRow({ host, onClick }: { host: DashboardHost; onClick: () => void }) {
  const status = hostStatus(host);
  return (
    <tr onClick={onClick} className="cursor-pointer border-t border-[#362168]/60 transition-colors hover:bg-white/[0.03]">
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-3">
          {host.profile ? (
            <img src={getImageUrl(host.profile)} alt="" className="h-10 w-10 rounded-xl border border-[#362168] object-cover" />
          ) : (
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#130538] text-slate-500">
              <UserRound className="h-4 w-4" />
            </span>
          )}
          <div className="min-w-0">
            <div className="truncate font-semibold text-white">{host.name}</div>
            <div className="truncate text-[11px] text-slate-400">{host.email || host.contact || "No contact details"}</div>
          </div>
          {host.hostLive && <span className="rounded-full bg-rose-500/15 px-2 py-1 text-[9px] font-bold text-rose-300">LIVE</span>}
        </div>
      </td>
      <td className="px-5 py-3.5">
        {host.agency ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-200"><Building2 className="h-3.5 w-3.5 text-fuchsia-300" />{host.agency.name}</span>
        ) : <span className="text-xs text-slate-500">Independent</span>}
      </td>
      <td className="px-5 py-3.5 text-xs text-slate-300">Level {host.hostLevel}</td>
      <td className="px-5 py-3.5 whitespace-nowrap text-xs text-slate-300">
        {host.callRate == null ? "—" : `${formatNumber(host.callRate)} diamonds/min`}
      </td>
      <td className="px-5 py-3.5 text-xs text-slate-300">{formatNumber(host.totalCoinsReceived)}</td>
      <td className="px-5 py-3.5">
        {host.pendingReports > 0 ? (
          <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[10px] font-semibold text-rose-300">{host.pendingReports} pending</span>
        ) : <span className="text-xs text-slate-500">0</span>}
      </td>
      <td className="px-5 py-3.5">
        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${status === "Active" ? "bg-emerald-500/10 text-emerald-300" : status === "Suspended" ? "bg-amber-500/10 text-amber-300" : "bg-rose-500/10 text-rose-300"}`}>{status}</span>
        {status === "Suspended" && host.bannedUntil && <div className="mt-1 text-[10px] text-slate-500">Until {new Date(host.bannedUntil).toLocaleDateString()}</div>}
      </td>
    </tr>
  );
}

export const HostListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState(searchParams.get("searchTerm") ?? "");
  const [searchTerm, setSearchTerm] = useState(searchParams.get("searchTerm") ?? "");

  useEffect(() => {
    const timer = window.setTimeout(() => setSearchTerm(searchValue.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [searchValue]);

  const filters = useMemo(() => ({
    status: (searchParams.get("status") || "all") as HostStatusFilter,
    liveNow: searchParams.has("liveNow") ? searchParams.get("liveNow") === "true" : undefined,
    inAgency: searchParams.has("inAgency") ? searchParams.get("inAgency") === "true" : undefined,
    agencyId: searchParams.get("agencyId") || undefined,
    hostLevel: searchParams.has("hostLevel") ? Number(searchParams.get("hostLevel")) : undefined,
    gender: searchParams.get("gender") || undefined,
    sortBy: (searchParams.get("sortBy") || "createdAt") as HostSortBy,
    sortOrder: (searchParams.get("sortOrder") || "desc") as "asc" | "desc",
    page: Math.max(1, Number(searchParams.get("page")) || 1),
    limit: 20,
  }), [searchParams]);

  useEffect(() => {
    if (searchTerm !== (searchParams.get("searchTerm") || "")) {
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        if (searchTerm) next.set("searchTerm", searchTerm);
        else next.delete("searchTerm");
        next.delete("page");
        return next;
      });
    }
  }, [searchTerm, searchParams, setSearchParams]);

  const query = { ...filters, searchTerm: searchTerm || undefined };
  const { data: stats, isFetching: statsLoading, isError: statsError, refetch: refetchStats } = useGetHostsStatsQuery();
  const { data, isLoading, isFetching, isError, refetch } = useGetHostsQuery(query);
  const hosts = data?.data ?? [];
  const pagination = data?.pagination;

  const updateFilter = (key: string, value: string) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (!value || value === "all") next.delete(key);
      else next.set(key, value);
      next.delete("page");
      return next;
    });
  };
  const setPage = (page: number) => setSearchParams((previous) => {
    const next = new URLSearchParams(previous);
    if (page <= 1) next.delete("page");
    else next.set("page", String(page));
    return next;
  });

  const statCards = [
    { title: "Total hosts", value: stats?.totalHosts, icon: Users, tone: "border-blue-500/20 bg-blue-500/10 text-blue-300" },
    { title: "Active hosts", value: stats?.activeHosts, icon: UserRound, tone: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300" },
    { title: "Live now", value: stats?.liveNow, icon: Radio, tone: "border-cyan-500/20 bg-cyan-500/10 text-cyan-300" },
    { title: "Suspended", value: stats?.suspended, icon: Clock3, tone: "border-amber-500/20 bg-amber-500/10 text-amber-300" },
    { title: "Banned", value: stats?.banned, icon: ShieldBan, tone: "border-rose-500/20 bg-rose-500/10 text-rose-300" },
    { title: "In agencies", value: stats?.inAgency, icon: Building2, tone: "border-fuchsia-500/20 bg-fuchsia-500/10 text-fuchsia-300" },
    { title: "Pending applications", value: stats?.pendingApplications, icon: Clock3, tone: "border-violet-500/20 bg-violet-500/10 text-violet-300" },
    { title: "New this month", value: stats?.newThisMonth, icon: Users, tone: "border-teal-500/20 bg-teal-500/10 text-teal-300" },
  ];

  return (
    <main className="space-y-6">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6DF8FB]">Operations / Creators</p>
          <h1 className="text-2xl font-bold tracking-tight text-white">Hosts Management</h1>
          <p className="mt-1 text-xs text-slate-400">Monitor approved hosts, their live activity and account standing.</p>
        </div>
        {(statsError || isError) && (
          <button type="button" onClick={() => { refetch(); refetchStats(); }} className="inline-flex items-center gap-2 self-start rounded-xl border border-rose-500/30 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/10">
            <RefreshCw className="h-3.5 w-3.5" /> Retry loading
          </button>
        )}
      </header>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4 2xl:grid-cols-8" aria-label="Host statistics">
        {statCards.map((card) => <StatCard key={card.title} {...card} loading={statsLoading && !stats} />)}
      </section>
      {statsError && <p role="alert" className="text-xs text-rose-300">Host statistics could not be loaded. The host list remains available.</p>}

      <section className={`${panelClass} space-y-4 p-4`}>
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative min-w-[220px] flex-1 xl:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input aria-label="Search hosts" className={`${inputClass} w-full pl-9`} value={searchValue} onChange={(event) => setSearchValue(event.target.value)} placeholder="Search name, email or phone" />
          </div>
          <div className="flex flex-wrap gap-2">
            <select aria-label="Host status" className={inputClass} value={filters.status} onChange={(event) => updateFilter("status", event.target.value)}>
              <option value="all">All statuses</option><option value="active">Active</option><option value="suspended">Suspended</option><option value="banned">Banned</option>
            </select>
            <select aria-label="Live status" className={inputClass} value={filters.liveNow === undefined ? "all" : String(filters.liveNow)} onChange={(event) => updateFilter("liveNow", event.target.value)}>
              <option value="all">Live: any</option><option value="true">Live now</option><option value="false">Not live</option>
            </select>
            <select aria-label="Agency filter" className={inputClass} value={filters.inAgency === undefined ? "all" : String(filters.inAgency)} onChange={(event) => updateFilter("inAgency", event.target.value)}>
              <option value="all">Any affiliation</option><option value="true">In an agency</option><option value="false">Independent</option>
            </select>
            <input aria-label="Agency ID" className={`${inputClass} w-36`} value={filters.agencyId ?? ""} onChange={(event) => updateFilter("agencyId", event.target.value)} placeholder="Agency ID" />
            <select aria-label="Host level" className={inputClass} value={filters.hostLevel ?? "all"} onChange={(event) => updateFilter("hostLevel", event.target.value)}>
              <option value="all">Any level</option>{Array.from({ length: 11 }, (_, level) => <option key={level} value={level}>Level {level}</option>)}
            </select>
            <select aria-label="Gender" className={inputClass} value={filters.gender ?? "all"} onChange={(event) => updateFilter("gender", event.target.value)}>
              <option value="all">Any gender</option><option value="MALE">Male</option><option value="FEMALE">Female</option>
            </select>
            <select aria-label="Sort hosts" className={inputClass} value={`${filters.sortBy}:${filters.sortOrder}`} onChange={(event) => {
              const [sortBy, sortOrder] = event.target.value.split(":");
              setSearchParams((previous) => { const next = new URLSearchParams(previous); next.set("sortBy", sortBy); next.set("sortOrder", sortOrder); next.delete("page"); return next; });
            }}>
              <option value="createdAt:desc">Newest first</option><option value="createdAt:asc">Oldest first</option><option value="name:asc">Name A–Z</option><option value="hostLevel:desc">Highest level</option><option value="totalCoinsReceived:desc">Top earnings</option><option value="totalFollowers:desc">Most followers</option>
            </select>
            <button type="button" onClick={() => { setSearchValue(""); setSearchParams({}); }} className="rounded-xl border border-[#362168] px-3 py-2 text-xs text-slate-300 hover:text-white">Clear</button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-b border-[#362168] pb-3">
          {(["all", "active", "suspended", "banned"] as HostStatusFilter[]).map((status) => (
            <button key={status} type="button" onClick={() => updateFilter("status", status)} className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${filters.status === status ? "bg-[#6DF8FB] text-[#130538]" : "bg-[#130538] text-slate-400 hover:text-white"}`}>{status === "all" ? "All hosts" : status}</button>
          ))}
          {isFetching && !isLoading && <span className="ml-auto text-[11px] text-slate-500">Updating results…</span>}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left">
            <thead><tr className="text-[10px] uppercase tracking-wider text-slate-500"><th className="px-5 pb-3 font-semibold">Host</th><th className="px-5 pb-3 font-semibold">Agency</th><th className="px-5 pb-3 font-semibold">Level</th><th className="px-5 pb-3 font-semibold">Call rate</th><th className="px-5 pb-3 font-semibold">Coins earned</th><th className="px-5 pb-3 font-semibold">Reports</th><th className="px-5 pb-3 font-semibold">Status</th></tr></thead>
            {isLoading ? null : (
              <tbody>{hosts.map((host) => <HostRow key={host._id} host={host} onClick={() => navigate(`/hosts/${host._id}`)} />)}</tbody>
            )}
          </table>
          {isLoading && <HostRowsSkeleton />}
          {!isLoading && isError && <div role="alert" className="py-12 text-center"><p className="text-sm font-semibold text-white">Could not load hosts</p><p className="mt-1 text-xs text-slate-400">Check your connection or permissions and try again.</p><button type="button" onClick={() => refetch()} className="mt-4 rounded-lg bg-[#6DF8FB] px-4 py-2 text-xs font-bold text-[#130538]">Try again</button></div>}
          {!isLoading && !isError && hosts.length === 0 && <div className="py-14 text-center"><span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#130538] text-slate-500"><Users className="h-5 w-5" /></span><p className="text-sm font-semibold text-white">No hosts found</p><p className="mt-1 text-xs text-slate-400">Try adjusting or clearing your filters.</p></div>}
        </div>
        {!isLoading && !isError && pagination && pagination.total > 0 && (
          <div className="flex items-center justify-between border-t border-[#362168] pt-3 text-xs text-slate-400">
            <span>Showing {((pagination.page - 1) * pagination.limit) + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {formatNumber(pagination.total)}</span>
            <div className="flex items-center gap-2"><button type="button" aria-label="Previous page" disabled={pagination.page <= 1} onClick={() => setPage(pagination.page - 1)} className="rounded-lg border border-[#362168] p-2 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button><span>Page {pagination.page} of {Math.max(pagination.totalPage, 1)}</span><button type="button" aria-label="Next page" disabled={pagination.page >= pagination.totalPage} onClick={() => setPage(pagination.page + 1)} className="rounded-lg border border-[#362168] p-2 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button></div>
          </div>
        )}
      </section>
    </main>
  );
};

export default HostListPage;
