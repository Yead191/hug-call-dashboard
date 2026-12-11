import { useState } from "react";
import { Link } from "react-router-dom";
import { LoaderCircle, Search, UserRound } from "lucide-react";
import { useGetAgencyMyHostsQuery } from "@/api/agencyDashboardApi";
import { useDebounce } from "@/hooks/useDebounce";
import { getImageUrl } from "@/lib/getImageUrl";
import { ROUTES } from "@/routes/routePaths";

export default function HostManagementPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search.trim(), 400);
  const query = useGetAgencyMyHostsQuery({ page, limit: 20, ...(debouncedSearch ? { searchTerm: debouncedSearch } : {}) });
  const hosts = query.currentData?.data ?? [];
  return <div className="mx-auto max-w-[1400px] space-y-5">
    <header><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-200/70">Agency workspace</p><h1 className="mt-1 text-2xl font-bold text-white">My hosts</h1><p className="mt-1 text-sm text-slate-400">View roster membership and current-month host contributions. Host account controls remain with platform administrators.</p></header>
    <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
      <div className="flex flex-col gap-3 border-b border-[#362168] p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search host name or email" className="h-10 w-full rounded-xl border border-[#362168] bg-[#130538] pl-9 pr-3 text-xs text-white outline-none placeholder:text-slate-500 focus:border-cyan-300/50" /></label>
        <p className="text-[11px] text-slate-500">Membership state is shown for each host.</p>
      </div>
      {query.isError ? <div className="p-10 text-center text-sm text-rose-200">Could not load your roster. <button type="button" onClick={() => void query.refetch()} className="font-semibold underline">Retry</button></div> : query.isLoading ? <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-400"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading hosts…</div> : hosts.length ? <>
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs"><thead className="bg-[#2A1A50]/60 text-[10px] uppercase tracking-wider text-slate-400"><tr>{["Host", "Membership", "Joined", "This month", "Details"].map((item) => <th key={item} className="px-4 py-3.5">{item}</th>)}</tr></thead><tbody className="divide-y divide-[#362168]">{hosts.map((member) => { const host = member.host; const image = getImageUrl(host.profile); return <tr key={member._id} className="hover:bg-white/[0.02]"><td className="px-4 py-3.5"><div className="flex items-center gap-3">{image ? <img src={image} alt="" className="h-9 w-9 rounded-xl object-cover" /> : <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#302052] text-cyan-100"><UserRound className="h-4 w-4" /></span>}<div><p className="font-semibold text-white">{host.name}</p><p className="mt-0.5 text-[11px] text-slate-400">{host.email ?? "—"}</p></div></div></td><td className="px-4 py-3.5"><StatusPill value={member.status} /></td><td className="px-4 py-3.5 text-slate-300">{formatDate(member.joinedAt)}</td><td className="px-4 py-3.5 font-semibold text-cyan-100">{member.thisMonthCoins.toLocaleString("en-US")} coins</td><td className="px-4 py-3.5"><Link to={ROUTES.HOST_MANAGEMENT_DETAILS(host._id)} className="rounded-lg border border-[#493274] px-3 py-2 text-[10px] font-semibold text-slate-200 hover:text-cyan-100">View host</Link></td></tr>; })}</tbody></table></div>
        {query.currentData?.pagination && query.currentData.pagination.totalPage > 1 && <div className="flex items-center justify-between border-t border-[#362168] px-4 py-3 text-xs text-slate-400"><span>Page {page} of {query.currentData.pagination.totalPage} · {query.currentData.pagination.total} hosts</span><div className="flex gap-2"><button type="button" disabled={page <= 1 || query.isFetching} onClick={() => setPage((value) => value - 1)} className="rounded-lg border border-[#493274] px-3 py-2 disabled:opacity-40">Previous</button><button type="button" disabled={page >= query.currentData.pagination.totalPage || query.isFetching} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-[#493274] px-3 py-2 disabled:opacity-40">Next</button></div></div>}
      </> : <div className="p-12 text-center"><UserRound className="mx-auto h-8 w-8 text-slate-500" /><p className="mt-3 text-sm font-semibold text-white">No hosts found</p><p className="mt-1 text-xs text-slate-500">Hosts associated with your agency will appear here.</p></div>}
    </section>
  </div>;
}

function StatusPill({ value }: { value: string }) { const active = value === "ACTIVE"; return <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${active ? "border-emerald-300/20 bg-emerald-300/[0.06] text-emerald-200" : "border-amber-300/20 bg-amber-300/[0.06] text-amber-200"}`}>{value}</span>; }
function formatDate(value: string) { const date = new Date(value); return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date); }
