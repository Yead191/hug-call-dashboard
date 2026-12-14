import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Eye, LoaderCircle, RefreshCw, Search, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { normalizeApiError } from "@/api/apiError";
import {
  useGetAgencyAdminListQuery,
  useGetAgencyAdminStatsQuery,
  useResetAgencyPasswordMutation,
  useReviewAgencyMutation,
  useSetAgencyStatusMutation,
} from "@/api/agencyDashboardApi";
import type { AgencyStatus, AgencySummary } from "@/api/agencyDashboardApi";
import { useDebounce } from "@/hooks/useDebounce";
import { getImageUrl } from "@/lib/getImageUrl";
import { ROUTES } from "@/routes/routePaths";

type StatusFilter = "ALL" | AgencyStatus;
const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "ALL", label: "All agencies" },
  { value: "PENDING", label: "Applications" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "SUSPENDED", label: "Suspended" },
];

export const AgencyListPage = ({ initialStatus = "ALL" }: { initialStatus?: StatusFilter } = {}) => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>(initialStatus);
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState<{ agency: AgencySummary; action: "reject" | "suspend" | "reactivate" } | null>(null);
  const [reason, setReason] = useState("");
  const [resetAgency, setResetAgency] = useState<AgencySummary | null>(null);
  const debouncedSearch = useDebounce(search.trim(), 400);
  const query = useGetAgencyAdminListQuery({
    page,
    limit: 20,
    ...(status !== "ALL" ? { status } : {}),
    ...(debouncedSearch ? { searchTerm: debouncedSearch } : {}),
  });
  const statsQuery = useGetAgencyAdminStatsQuery();
  const [reviewAgency, reviewState] = useReviewAgencyMutation();
  const [setStatusMutation, statusState] = useSetAgencyStatusMutation();
  const [resetPassword, resetState] = useResetAgencyPasswordMutation();
  const rows = query.currentData?.data ?? [];
  const pagination = query.currentData?.pagination;
  const stats = statsQuery.currentData?.data;
  const isMutating = reviewState.isLoading || statusState.isLoading || resetState.isLoading;
  const tabs = useMemo(() => STATUS_OPTIONS.map((item) => ({
    ...item,
    count: item.value === "ALL" ? stats?.total : item.value === "PENDING" ? stats?.pending : item.value === "APPROVED" ? stats?.approved : item.value === "REJECTED" ? stats?.rejected : stats?.suspended,
  })), [stats]);

  const runConfirm = async () => {
    if (!confirm) return;
    try {
      if (confirm.action === "reject") {
        await reviewAgency({ id: confirm.agency._id, status: "REJECTED", ...(reason.trim() ? { reason: reason.trim() } : {}) }).unwrap();
        toast.success("Agency application rejected.");
      } else {
        await setStatusMutation({
          id: confirm.agency._id,
          status: confirm.action === "suspend" ? "SUSPENDED" : "APPROVED",
          ...(reason.trim() && confirm.action === "suspend" ? { reason: reason.trim() } : {}),
        }).unwrap();
        toast.success(confirm.action === "suspend" ? "Agency suspended." : "Agency reactivated.");
      }
      setConfirm(null);
      setReason("");
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };

  const approve = async (agency: AgencySummary) => {
    try {
      const response = await reviewAgency({ id: agency._id, status: "APPROVED" }).unwrap();
      if (!response.data.emailSent) {
        toast.warning("Approved, but the email failed. Use Reset Password.");
        setResetAgency(agency);
      } else {
        toast.success("Agency approved. Login instructions were emailed to the owner.");
      }
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };

  const sendPasswordReset = async (agency: AgencySummary) => {
    try {
      const result = await resetPassword(agency._id).unwrap();
      if (result.data.emailSent) toast.success(`A new password was emailed to ${agency.owner.email ?? agency.contact}.`);
      else toast.warning("Password reset completed, but the email could not be delivered.");
      setResetAgency(null);
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-200/70">Partner operations</p>
          <h1 className="mt-1 text-2xl font-bold text-white">{initialStatus === "PENDING" ? "Agency applications" : "Agencies"}</h1>
          <p className="mt-1 text-sm text-slate-400">{initialStatus === "PENDING" ? "Review pending partner applications and manage each decision." : "Manage approved partners and monitor agency account status."}</p>
        </div>
        <Link to={ROUTES.AGENCY_SELLER_REQUESTS} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#493274] px-4 text-xs font-semibold text-cyan-100 hover:bg-white/5">
          <ShieldCheck className="h-4 w-4" /> Coin seller operations
        </Link>
      </header>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          ["Total agencies", stats?.total],
          ["Pending applications", stats?.pending],
          ["Approved", stats?.approved],
          ["Rejected", stats?.rejected],
          ["Suspended", stats?.suspended],
        ].map(([label, count]) => (
          <article key={String(label)} className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4">
            <p className="text-xs text-slate-400">{label}</p>
            <p className="mt-2 text-2xl font-bold text-white">{statsQuery.isLoading || statsQuery.isError ? "—" : Number(count ?? 0).toLocaleString()}</p>
          </article>
        ))}
      </section>
      {statsQuery.isError && <p role="alert" className="text-xs text-rose-200">Agency statistics are unavailable. <button type="button" onClick={() => void statsQuery.refetch()} className="font-semibold underline">Retry</button></p>}

      <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
        <div className="flex flex-col gap-4 border-b border-[#362168] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button key={tab.value} type="button" onClick={() => { setStatus(tab.value); setPage(1); }} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold ${status === tab.value ? "bg-cyan-300 text-[#130538]" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
                {tab.label}{tab.count !== undefined && <span className="ml-1.5 opacity-70">{tab.count}</span>}
              </button>
            ))}
          </div>
          <label className="relative block w-full lg:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search agency, owner, NID or phone" className="h-10 w-full rounded-xl border border-[#362168] bg-[#130538] pl-9 pr-3 text-xs text-white outline-none placeholder:text-slate-500 focus:border-cyan-300/50" />
          </label>
        </div>
        {query.isError ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-rose-200">Could not load agencies.</p>
            <button type="button" onClick={() => void query.refetch()} className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-cyan-200"><RefreshCw className="h-3.5 w-3.5" /> Retry</button>
          </div>
        ) : query.isLoading ? (
          <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-slate-400"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading agencies…</div>
        ) : rows.length === 0 ? (
          <div className="p-12 text-center">
            <Building2 className="mx-auto h-8 w-8 text-slate-500" />
            <p className="mt-3 text-sm font-semibold text-white">{search ? "No agencies match your search" : "No agencies in this view"}</p>
            <p className="mt-1 text-xs text-slate-500">Applications and partner accounts will appear here when available.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-xs">
                <thead className="bg-[#2A1A50]/60 text-[10px] uppercase tracking-wider text-slate-400">
                  <tr>{["Agency / owner", "Contact", "NID", "Hosts", "Seller", "Applied", "Status", "Actions"].map((heading) => <th key={heading} className="px-4 py-3.5 font-semibold">{heading}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-[#362168]/70">
                  {rows.map((agency) => (
                    <tr key={agency._id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={agency.name} src={agency.owner.profile} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="max-w-48 truncate font-semibold text-white">{agency.name}</p>
                              {agency.source && (
                                <span className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[9px] font-semibold ${
                                  agency.source === "DASHBOARD"
                                    ? "border-violet-300/20 bg-violet-300/[0.06] text-violet-200"
                                    : "border-sky-300/20 bg-sky-300/[0.06] text-sky-200"
                                }`}>
                                  {agency.source === "DASHBOARD" ? "Dashboard" : "App"}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-[11px] text-slate-400">{agency.owner.name} · {agency.owner.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-300">{agency.contact || "—"}</td>
                      <td className="px-4 py-3.5 font-mono text-slate-300">{agency.nidNumber || "—"}</td>
                      <td className="px-4 py-3.5 text-slate-200">{agency.memberCount.toLocaleString()}</td>
                      <td className="px-4 py-3.5"><StatusPill value={agency.sellerStatus} /></td>
                      <td className="px-4 py-3.5 text-slate-400">{formatDate(agency.appliedAt)}</td>
                      <td className="px-4 py-3.5"><StatusPill value={agency.status} /></td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <Link title="View details" to={ROUTES.AGENCY_DETAILS(agency._id)} className="grid h-8 w-8 place-items-center rounded-lg border border-[#493274] text-slate-300 hover:text-cyan-100"><Eye className="h-3.5 w-3.5" /></Link>
                          {agency.status === "PENDING" && <>
                            <button type="button" disabled={isMutating} onClick={() => void approve(agency)} className="rounded-lg bg-emerald-400/10 px-2.5 py-2 text-[10px] font-bold text-emerald-200 hover:bg-emerald-400/20 disabled:opacity-50">Approve</button>
                            <button type="button" disabled={isMutating} onClick={() => { setConfirm({ agency, action: "reject" }); setReason(""); }} className="rounded-lg bg-rose-400/10 px-2.5 py-2 text-[10px] font-bold text-rose-200 hover:bg-rose-400/20 disabled:opacity-50">Reject</button>
                          </>}
                          {agency.status === "APPROVED" && <button type="button" disabled={isMutating} onClick={() => { setConfirm({ agency, action: "suspend" }); setReason(""); }} className="rounded-lg border border-[#493274] px-2.5 py-2 text-[10px] font-bold text-slate-300 hover:text-rose-200 disabled:opacity-50">Suspend</button>}
                          {agency.status === "SUSPENDED" && <button type="button" disabled={isMutating} onClick={() => { setConfirm({ agency, action: "reactivate" }); setReason(""); }} className="rounded-lg border border-[#493274] px-2.5 py-2 text-[10px] font-bold text-cyan-100 hover:bg-white/5 disabled:opacity-50">Reactivate</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {pagination && pagination.totalPage > 1 && <div className="flex items-center justify-between border-t border-[#362168] px-4 py-3 text-xs text-slate-400"><span>Page {pagination.page} of {pagination.totalPage} · {pagination.total} agencies</span><div className="flex gap-2"><button type="button" disabled={page <= 1 || query.isFetching} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-[#493274] px-3 py-2 disabled:opacity-40">Previous</button><button type="button" disabled={page >= pagination.totalPage || query.isFetching} onClick={() => setPage((current) => current + 1)} className="rounded-lg border border-[#493274] px-3 py-2 disabled:opacity-40">Next</button></div></div>}
          </>
        )}
      </section>

      {confirm && <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
        <form onSubmit={(event) => { event.preventDefault(); void runConfirm(); }} className="w-full max-w-md rounded-2xl border border-[#493274] bg-[#1b0b3b] p-5 shadow-2xl">
          <h2 className="text-base font-bold text-white">{confirm.action === "reject" ? "Reject application" : confirm.action === "suspend" ? "Suspend agency" : "Reactivate agency"}</h2>
          <p className="mt-2 text-sm text-slate-400">{confirm.agency.name}</p>
          {confirm.action !== "reactivate" && <label className="mt-4 block text-xs font-semibold text-slate-300">Reason <span className="font-normal text-slate-500">(optional, max 500 characters)</span><textarea rows={4} maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} className="mt-2 w-full resize-y rounded-xl border border-[#362168] bg-[#100526] px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-300/50" /></label>}
          <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setConfirm(null)} className="rounded-xl border border-[#493274] px-4 py-2.5 text-xs font-semibold text-slate-300">Cancel</button><button type="submit" disabled={isMutating} className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-bold text-[#130538] disabled:opacity-50">{isMutating && <LoaderCircle className="h-4 w-4 animate-spin" />}Confirm</button></div>
        </form>
      </div>}

      {resetAgency && <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
        <section className="w-full max-w-md rounded-2xl border border-[#493274] bg-[#1b0b3b] p-5 shadow-2xl"><h2 className="text-base font-bold text-white">Send a new agency password?</h2><p className="mt-2 text-sm leading-relaxed text-slate-400">A new password will be emailed to {resetAgency.owner.email ?? resetAgency.contact}; the old password will stop working.</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setResetAgency(null)} className="rounded-xl border border-[#493274] px-4 py-2.5 text-xs font-semibold text-slate-300">Cancel</button><button type="button" disabled={isMutating} onClick={() => void sendPasswordReset(resetAgency)} className="rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-bold text-[#130538] disabled:opacity-50">Send password</button></div></section>
      </div>}
    </div>
  );
};

export const AgencyApplicationsPage = () => <AgencyListPage key="agency-applications" initialStatus="PENDING" />;

function Avatar({ name, src }: { name: string; src?: string | null }) {
  const image = getImageUrl(src);
  return image ? <img src={image} alt="" className="h-9 w-9 shrink-0 rounded-xl border border-[#493274] object-cover" /> : <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#302052] text-xs font-bold text-cyan-100">{name.slice(0, 1).toUpperCase()}</span>;
}

function StatusPill({ value }: { value: string }) {
  const style = value === "APPROVED" || value === "ACTIVE" || value === "CREDITED" ? "border-emerald-300/20 bg-emerald-300/[0.07] text-emerald-200" : value === "PENDING" || value === "HELD" ? "border-amber-300/20 bg-amber-300/[0.07] text-amber-200" : value === "SUSPENDED" || value === "REJECTED" ? "border-rose-300/20 bg-rose-300/[0.07] text-rose-200" : "border-[#493274] bg-white/[0.03] text-slate-300";
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${style}`}>{value.replaceAll("_", " ")}</span>;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}

export default AgencyListPage;
