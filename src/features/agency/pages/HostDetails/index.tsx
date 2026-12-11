import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, LoaderCircle, Trash2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { normalizeApiError } from "@/api/apiError";
import { useGetAgencyMyHostQuery, useRemoveAgencyHostMutation } from "@/api/agencyDashboardApi";
import { getImageUrl } from "@/lib/getImageUrl";
import { ROUTES } from "@/routes/routePaths";

export default function AgencyHostDetailsPage() {
  const { hostId = "" } = useParams();
  const navigate = useNavigate();
  const query = useGetAgencyMyHostQuery(hostId, { skip: !hostId });
  const [removeHost, mutation] = useRemoveAgencyHostMutation();
  const [showConfirm, setShowConfirm] = useState(false);
  const data = query.currentData?.data;
  const host = data?.member.host;
  const image = getImageUrl(host?.profile);
  const remove = async () => {
    try { await removeHost(hostId).unwrap(); toast.success(`${host?.name ?? "Host"} has been removed from your roster.`); navigate(ROUTES.HOST_MANAGEMENT, { replace: true }); }
    catch (error) { toast.error(normalizeApiError(error).message); }
  };
  if (query.isLoading) return <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-slate-400"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading host details…</div>;
  if (query.isError || !data || !host) return <section className="mx-auto max-w-xl rounded-2xl border border-[#362168] bg-[#1F1142] p-8 text-center"><h1 className="text-lg font-bold text-white">Host not found on your roster</h1><p className="mt-2 text-sm text-slate-400">This host may have left or been removed from your agency.</p><Link to={ROUTES.HOST_MANAGEMENT} className="mt-4 inline-flex text-sm font-bold text-cyan-200">Back to My Hosts</Link></section>;
  return <div className="mx-auto max-w-[1200px] space-y-5">
    <Link to={ROUTES.HOST_MANAGEMENT} className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-cyan-100"><ArrowLeft className="h-4 w-4" /> My hosts</Link>
    <section className="flex flex-col gap-5 rounded-2xl border border-[#362168] bg-[#1F1142] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex items-center gap-4">{image ? <img src={image} alt="" className="h-16 w-16 rounded-2xl object-cover" /> : <span className="grid h-16 w-16 place-items-center rounded-2xl bg-[#302052] text-cyan-100"><UserRound className="h-7 w-7" /></span>}<div><h1 className="text-xl font-bold text-white">{host.name}</h1><p className="mt-1 text-sm text-slate-400">{host.email || "Email not available"}</p><div className="mt-2 flex gap-2"><StatusPill value={data.member.status} />{host.level !== undefined && <span className="rounded-full border border-[#493274] px-2.5 py-1 text-[10px] text-slate-300">Level {host.level}</span>}</div></div></div>
      {data.member.status === "ACTIVE" && <button type="button" onClick={() => setShowConfirm(true)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-300/20 px-4 py-2.5 text-xs font-semibold text-rose-200 hover:bg-rose-300/[0.05]"><Trash2 className="h-4 w-4" /> Remove from roster</button>}
    </section>
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <EarningCard title={`This month · ${data.month}`} total={data.thisMonth.total} breakdown={data.thisMonth.byType} />
      <EarningCard title="Since joining" total={data.sinceJoined.total} breakdown={data.sinceJoined.byType} />
    </section>
    <p className="rounded-xl border border-[#362168] bg-[#1F1142]/70 px-4 py-3 text-xs leading-relaxed text-slate-400">Host activity and account eligibility are managed by the platform. You can remove this host from your agency roster; agency owners cannot ban or deactivate host accounts.</p>
    {showConfirm && <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"><section className="w-full max-w-md rounded-2xl border border-[#493274] bg-[#1b0b3b] p-5"><h2 className="text-base font-bold text-white">Remove host from roster?</h2><p className="mt-2 text-sm leading-relaxed text-slate-400">{host.name} will no longer be an active member of your agency. This does not suspend their platform account.</p><div className="mt-5 flex justify-end gap-2"><button type="button" disabled={mutation.isLoading} onClick={() => setShowConfirm(false)} className="rounded-xl border border-[#493274] px-4 py-2.5 text-xs font-semibold text-slate-300">Cancel</button><button type="button" disabled={mutation.isLoading} onClick={() => void remove()} className="inline-flex items-center gap-2 rounded-xl bg-rose-400 px-4 py-2.5 text-xs font-bold text-[#200414] disabled:opacity-50">{mutation.isLoading && <LoaderCircle className="h-4 w-4 animate-spin" />}Remove host</button></div></section></div>}
  </div>;
}

function EarningCard({ title, total, breakdown }: { title: string; total: number; breakdown: Record<string, number> }) { return <article className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5"><h2 className="text-sm font-bold text-white">{title}</h2><p className="mt-3 text-3xl font-bold text-cyan-100">{total.toLocaleString("en-US")} coins</p><div className="mt-4 space-y-2">{Object.entries(breakdown).map(([type, value]) => <div key={type} className="flex justify-between border-t border-[#362168]/70 pt-2 text-xs"><span className="text-slate-400">{type.replaceAll("_", " ")}</span><span className="font-semibold text-slate-200">{value.toLocaleString("en-US")}</span></div>)}</div></article>; }
function StatusPill({ value }: { value: string }) { const active = value === "ACTIVE"; return <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${active ? "border-emerald-300/20 text-emerald-200" : "border-amber-300/20 text-amber-200"}`}>{value}</span>; }
