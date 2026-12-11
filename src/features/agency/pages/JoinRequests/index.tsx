import { useState } from "react";
import { Check, LoaderCircle, RefreshCw, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { normalizeApiError } from "@/api/apiError";
import { useGetAgencyJoinRequestsQuery, useUpdateAgencyJoinRequestMutation } from "@/api/agencyDashboardApi";
import { getImageUrl } from "@/lib/getImageUrl";

export default function AgencyJoinRequestsPage() {
  const [page, setPage] = useState(1);
  const query = useGetAgencyJoinRequestsQuery({ page, limit: 20 });
  const [update, mutation] = useUpdateAgencyJoinRequestMutation();
  const requests = query.currentData?.data ?? [];
  const decide = async (id: string, status: "APPROVED" | "REJECTED") => {
    try { await update({ id, status }).unwrap(); toast.success(status === "APPROVED" ? "Host request approved." : "Host request declined."); }
    catch (error) { toast.error(normalizeApiError(error).message); }
  };
  return <div className="mx-auto max-w-[1300px] space-y-5">
    <header><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-200/70">Agency workspace</p><h1 className="mt-1 text-2xl font-bold text-white">Join requests</h1><p className="mt-1 text-sm text-slate-400">Review hosts who have requested to join your agency.</p></header>
    <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
      {query.isError ? <div className="p-8 text-center"><p className="text-sm text-rose-200">Could not load join requests.</p><button type="button" onClick={() => void query.refetch()} className="mt-3 inline-flex items-center gap-2 text-xs text-cyan-100"><RefreshCw className="h-3.5 w-3.5" /> Retry</button></div> : query.isLoading ? <Loading /> : requests.length ? <div className="divide-y divide-[#362168]">{requests.map((request) => {
        const image = getImageUrl(request.host.profile);
        return <article key={request._id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"><div className="flex min-w-0 items-center gap-3">{image ? <img src={image} alt="" className="h-11 w-11 rounded-xl object-cover" /> : <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#302052] text-cyan-100"><UserRound className="h-5 w-5" /></span>}<div className="min-w-0"><p className="truncate font-semibold text-white">{request.host.name}</p><p className="mt-1 truncate text-xs text-slate-400">{request.host.email || "Email not available"}{request.host.country ? ` · ${request.host.country}` : ""}{request.host.level ? ` · Level ${request.host.level}` : ""}</p><p className="mt-1 text-[10px] text-slate-500">Requested {formatDate(request.requestedAt)}</p></div></div><div className="flex items-center gap-2">{request.status === "PENDING" ? <><button type="button" disabled={mutation.isLoading} onClick={() => void decide(request._id, "REJECTED")} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300/20 px-3 py-2.5 text-xs font-semibold text-rose-200 disabled:opacity-50"><X className="h-3.5 w-3.5" /> Decline</button><button type="button" disabled={mutation.isLoading} onClick={() => void decide(request._id, "APPROVED")} className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-300 px-3 py-2.5 text-xs font-bold text-[#130538] disabled:opacity-50"><Check className="h-3.5 w-3.5" /> Accept host</button></> : <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${request.status === "APPROVED" ? "border-emerald-300/20 text-emerald-200" : "border-rose-300/20 text-rose-200"}`}>{request.status}</span>}</div></article>;
      })}</div> : <div className="p-14 text-center"><UserRound className="mx-auto h-8 w-8 text-slate-500" /><p className="mt-3 text-sm font-semibold text-white">You’re all caught up</p><p className="mt-1 text-xs text-slate-500">New host join requests will appear here.</p></div>}
      {query.currentData?.pagination && query.currentData.pagination.totalPage > 1 && <div className="flex items-center justify-between border-t border-[#362168] px-4 py-3 text-xs text-slate-400"><span>Page {page} of {query.currentData.pagination.totalPage}</span><div className="flex gap-2"><button type="button" disabled={page <= 1 || query.isFetching} onClick={() => setPage((value) => value - 1)} className="rounded-lg border border-[#493274] px-3 py-2 disabled:opacity-40">Previous</button><button type="button" disabled={page >= query.currentData.pagination.totalPage || query.isFetching} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-[#493274] px-3 py-2 disabled:opacity-40">Next</button></div></div>}
    </section>
  </div>;
}

function Loading() { return <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-400"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading requests…</div>; }
function formatDate(value: string) { const date = new Date(value); return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(date); }
