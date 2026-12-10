import { ArrowLeft, LoaderCircle, Shield, ShieldAlert } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useGetAdminPermissionsQuery, useGetSubAdminQuery } from "@/api/adminApi";
import { getImageUrl } from "@/lib/getImageUrl";
import { formatDate } from "@/lib/date";
import { ROUTES } from "@/routes/routePaths";

export function AdminDetailsPage() {
  const { id = "" } = useParams<{ id: string }>();
  const adminQuery = useGetSubAdminQuery(id, { skip: !id });
  const permissionsQuery = useGetAdminPermissionsQuery();
  const admin = adminQuery.data?.data;
  const labels = new Map((permissionsQuery.data?.data ?? []).map(({ key, label }) => [key, label]));

  if (adminQuery.isLoading) {
    return <div className="flex min-h-64 items-center justify-center gap-2 text-xs text-slate-400"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading sub admin…</div>;
  }

  if (adminQuery.isError || !admin) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-[#362168] bg-[#1F1142] p-8 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-rose-300" />
        <h1 className="mt-3 text-lg font-bold text-white">Sub admin not found</h1>
        <p className="mt-1 text-xs text-slate-400">This account may have been deleted, or its details could not be loaded.</p>
        <Link to={ROUTES.ADMINS} className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#493274] px-4 py-2.5 text-xs font-semibold text-cyan-100 hover:bg-white/5"><ArrowLeft className="h-4 w-4" /> Back to sub admins</Link>
      </section>
    );
  }

  const avatar = getImageUrl(admin.profile);
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link to={ROUTES.ADMINS} className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-cyan-100">
        <ArrowLeft className="h-4 w-4" /> Back to sub admins
      </Link>
      <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-lg sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {avatar ? (
            <img src={avatar} alt="" className="h-16 w-16 rounded-2xl border border-[#493274] object-cover" />
          ) : (
            <span className="grid h-16 w-16 place-items-center rounded-2xl border border-[#493274] bg-[#302052] text-xl font-bold text-cyan-100">{admin.name.slice(0, 1).toUpperCase()}</span>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-white">{admin.name}</h1>
              <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${admin.status === "active" ? "border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-200" : "border-rose-400/20 bg-rose-400/[0.08] text-rose-200"}`}>{admin.status === "active" ? "Active" : "Blocked"}</span>
            </div>
            <p className="mt-1 truncate text-sm text-slate-400">{admin.email}</p>
          </div>
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-300/10 text-cyan-200"><Shield className="h-5 w-5" /></span>
        </div>
        {admin.status === "blocked" && (
          <div className="mt-5 rounded-xl border border-rose-400/15 bg-rose-400/[0.05] p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-rose-200">Block reason</p>
            <p className="mt-1 text-xs text-slate-300">{admin.banReason || "No reason provided"}</p>
            {admin.bannedAt && <p className="mt-1 text-[10px] text-slate-500">Blocked {formatDate(admin.bannedAt)}</p>}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-white">Assigned pages</h2>
            <p className="mt-1 text-xs text-slate-500">{admin.permissions.length} page permissions</p>
          </div>
        </div>
        {permissionsQuery.isError ? (
          <p className="mt-4 text-xs text-rose-200">Permission labels could not be loaded. Showing permission keys.</p>
        ) : null}
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {admin.permissions.map((permission) => (
            <div key={permission} className="rounded-xl border border-[#493274] bg-[#130538]/50 px-3.5 py-3">
              <p className="text-xs font-semibold text-slate-200">{labels.get(permission) ?? permission}</p>
              <p className="mt-1 font-mono text-[10px] text-slate-500">{permission}</p>
            </div>
          ))}
          {!admin.permissions.length && <p className="col-span-full rounded-xl border border-dashed border-[#493274] p-5 text-center text-xs text-slate-500">No pages are assigned to this account.</p>}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <InfoCard label="Account created" value={formatDate(admin.createdAt)} />
        <InfoCard label="Last updated" value={formatDate(admin.updatedAt)} />
      </section>
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl border border-[#362168] bg-[#1F1142] p-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</p><p className="mt-1.5 text-xs font-medium text-slate-200">{value}</p></div>;
}

export default AdminDetailsPage;
