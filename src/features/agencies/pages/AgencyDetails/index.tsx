import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, LoaderCircle, RefreshCw, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { normalizeApiError } from "@/api/apiError";
import {
  useGetAgencyAdminEarningsQuery,
  useGetAgencyAdminHostsQuery,
  useGetAgencyAdminQuery,
  useGetAgencyAdminTransfersQuery,
  useResetAgencyPasswordMutation,
} from "@/api/agencyDashboardApi";
import { getImageUrl } from "@/lib/getImageUrl";
import { ROUTES } from "@/routes/routePaths";

type DetailTab = "overview" | "hosts" | "earnings" | "transfers";

export function AgencyDetailsPage() {
  const { id = "" } = useParams();
  const [tab, setTab] = useState<DetailTab>("overview");
  const [transfersPage, setTransfersPage] = useState(1);
  const [confirmReset, setConfirmReset] = useState(false);
  const query = useGetAgencyAdminQuery(id, { skip: !id });
  const hostsQuery = useGetAgencyAdminHostsQuery(
    { id, status: "ACTIVE" },
    { skip: !id || tab !== "hosts" }
  );
  const earningsQuery = useGetAgencyAdminEarningsQuery(id, { skip: !id || tab !== "earnings" });
  const transfersQuery = useGetAgencyAdminTransfersQuery(
    { agency: id, page: transfersPage, limit: 20 },
    { skip: !id || tab !== "transfers" }
  );
  const [resetPassword, resetState] = useResetAgencyPasswordMutation();
  const agency = query.currentData?.data;
  const ownerImage = getImageUrl(agency?.owner.profile);
  const reset = async () => {
    try {
      const result = await resetPassword(id).unwrap();
      toast.success(
        result.data.emailSent
          ? `New password sent to ${agency?.owner.email ?? agency?.contact}.`
          : "Password reset completed, but the email failed to send."
      );
      setConfirmReset(false);
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };
  if (query.isLoading) return <Loading />;
  if (query.isError || !agency)
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-[#362168] bg-[#1F1142] p-8 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-rose-200" />
        <h1 className="mt-3 text-lg font-bold text-white">Agency not found</h1>
        <p className="mt-2 text-sm text-slate-400">
          This agency may have been removed or its details could not be loaded.
        </p>
        <Link
          to={ROUTES.AGENCIES}
          className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-cyan-100"
        >
          <ArrowLeft className="h-4 w-4" /> Back to agencies
        </Link>
      </section>
    );
  const tabs: { value: DetailTab; label: string }[] = [
    { value: "overview", label: "Overview" },
    { value: "hosts", label: `Hosts (${agency.memberCount})` },
    { value: "earnings", label: "Earnings" },
    { value: "transfers", label: "Seller transfers" },
  ];
  return (
    <div className="mx-auto max-w-[1400px] space-y-5">
      <Link
        to={ROUTES.AGENCIES}
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-cyan-100"
      >
        <ArrowLeft className="h-4 w-4" /> Agencies
      </Link>
      <section className="flex flex-col gap-5 rounded-2xl border border-[#362168] bg-[#1F1142] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          {ownerImage ? (
            <img src={ownerImage} alt="" className="h-14 w-14 rounded-2xl object-cover" />
          ) : (
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#302052] text-lg font-bold text-cyan-100">
              {agency.name.slice(0, 1)}
            </span>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-white">{agency.name}</h1>
              <Pill value={agency.status} />
              {agency.source && (
                <span className="rounded-full border border-violet-300/20 bg-violet-300/[0.06] px-2 py-1 text-[10px] font-semibold text-violet-200">
                  Source: {agency.source === "DASHBOARD" ? "Dashboard" : "App"}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-400">
              {agency.owner.name} · {agency.owner.email}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {agency.contact} · {agency.owner.city ?? "Location unavailable"}
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={
            resetState.isLoading || agency.status === "PENDING" || agency.status === "REJECTED"
          }
          onClick={() => setConfirmReset(true)}
          className="rounded-xl border border-[#493274] px-4 py-2.5 text-xs font-semibold text-cyan-100 disabled:opacity-40"
        >
          {resetState.isLoading ? "Sending…" : "Reset password"}
        </button>
      </section>
      <nav className="flex gap-2 overflow-x-auto border-b border-[#362168]">
        {tabs.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setTab(item.value)}
            className={`shrink-0 border-b-2 px-4 py-3 text-xs font-semibold ${tab === item.value ? "border-cyan-300 text-cyan-100" : "border-transparent text-slate-400 hover:text-white"}`}
          >
            {item.label}
          </button>
        ))}
      </nav>
      {tab === "overview" && (
        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5">
            <h2 className="text-sm font-bold text-white">Application details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Fact label="Owner contact" value={agency.owner.contact ?? agency.contact} />
              <Fact label="National ID" value={agency.nidNumber} />
              <Fact label="TIN" value={agency.tinNumber || "Not provided"} />
              <Fact label="Applied" value={formatDate(agency.appliedAt)} />
              <Fact label="Seller access" value={agency.sellerStatus} />
              <Fact label="Members" value={String(agency.memberCount)} />
            </div>
            {agency.rejectReason && (
              <p className="mt-4 rounded-xl border border-rose-300/15 bg-rose-300/[0.04] p-3 text-xs text-rose-100">
                Review note: {agency.rejectReason}
              </p>
            )}
          </section>
          <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5">
            <h2 className="text-sm font-bold text-white">Identity documents</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Document label="NID front" path={agency.nidFront} />
              <Document label="NID back" path={agency.nidBack} />
            </div>
          </section>
          {agency.overview && (
            <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 lg:col-span-2">
              <h2 className="text-sm font-bold text-white">Partner overview</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Fact label="Active hosts" value={String(agency.overview.activeHosts)} />
                <Fact label="Pending requests" value={String(agency.overview.pendingRequests)} />
                <Fact
                  label="Current month host coins"
                  value={agency.overview.currentMonth.totalHostCoins.toLocaleString()}
                />
                <Fact
                  label="Estimated commission"
                  value={`${agency.overview.currentMonth.estimatedCoins.toLocaleString()} · ${agency.overview.currentMonth.percent}%`}
                />
                <Fact label="Coin balance" value={agency.overview.coins.toLocaleString()} />
                <Fact
                  label="Seller stock"
                  value={agency.overview.sellerDiamonds.toLocaleString()}
                />
                <Fact
                  label="Total earned"
                  value={agency.overview.totalEarnedCoins.toLocaleString()}
                />
                <Fact label="Held coins" value={agency.overview.heldCoins.toLocaleString()} />
              </div>
            </section>
          )}
        </div>
      )}
      {tab === "hosts" && (
        <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
          {hostsQuery.isError ? (
            <QueryError retry={() => void hostsQuery.refetch()} />
          ) : hostsQuery.isLoading ? (
            <Loading />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-xs">
                <thead className="bg-[#2A1A50]/60 text-[10px] uppercase text-slate-400">
                  <tr>
                    {["Host", "Status", "Joined", "This month coins"].map((item) => (
                      <th key={item} className="px-4 py-3">
                        {item}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#362168]">
                  {(hostsQuery.currentData?.data ?? []).map((member) => (
                    <tr key={member._id}>
                      <td className="px-4 py-3.5 font-semibold text-white">
                        {member.host.name}
                        <span className="mt-1 block text-slate-500">{member.host.email}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <Pill value={member.status} />
                      </td>
                      <td className="px-4 py-3.5 text-slate-300">{formatDate(member.joinedAt)}</td>
                      <td className="px-4 py-3.5 text-cyan-100">
                        {member.thisMonthCoins.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!hostsQuery.currentData?.data?.length && <Empty text="No active hosts found." />}
            </div>
          )}
        </section>
      )}
      {tab === "earnings" && (
        <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
          {earningsQuery.isError ? (
            <QueryError retry={() => void earningsQuery.refetch()} />
          ) : earningsQuery.isLoading ? (
            <Loading />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="bg-[#2A1A50]/60 text-[10px] uppercase text-slate-400">
                  <tr>
                    {["Month", "Hosts", "Host coins", "Rate", "Agency coins", "Status"].map(
                      (item) => (
                        <th key={item} className="px-4 py-3">
                          {item}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#362168]">
                  {(earningsQuery.currentData?.data ?? []).map((earning) => (
                    <tr key={earning._id}>
                      <td className="px-4 py-3.5 text-white">{earning.month}</td>
                      <td className="px-4 py-3.5 text-slate-300">{earning.hostCount}</td>
                      <td className="px-4 py-3.5 text-slate-300">
                        {earning.totalHostCoins.toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 text-slate-300">{earning.percent}%</td>
                      <td className="px-4 py-3.5 font-bold text-cyan-100">
                        {earning.agencyCoins.toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5">
                        <Pill value={earning.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!earningsQuery.currentData?.data?.length && (
                <Empty text="No earning statements available." />
              )}
            </div>
          )}
        </section>
      )}
      {tab === "transfers" && (
        <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
          {transfersQuery.isError ? (
            <QueryError retry={() => void transfersQuery.refetch()} />
          ) : transfersQuery.isLoading ? (
            <Loading />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-xs">
                <thead className="bg-[#2A1A50]/60 text-[10px] uppercase text-slate-400">
                  <tr>
                    {["Sender", "Recipient", "Amount", "Date"].map((item) => (
                      <th key={item} className="px-4 py-3">
                        {item}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#362168]">
                  {(transfersQuery.currentData?.data ?? []).map((transfer) => (
                    <tr key={transfer._id}>
                      <td className="px-4 py-3.5 text-white">
                        {transfer.sender.name}
                        <span className="mt-1 block text-slate-500">{transfer.sender.email}</span>
                      </td>
                      <td className="px-4 py-3.5 text-white">{transfer.receiver.name}</td>
                      <td className="px-4 py-3.5 font-semibold text-cyan-100">
                        {transfer.amount.toLocaleString()} diamonds
                      </td>
                      <td className="px-4 py-3.5 text-slate-400">
                        {formatDate(transfer.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!transfersQuery.currentData?.data?.length && (
                <Empty text="No seller transfers for this agency." />
              )}
              {transfersQuery.currentData?.pagination &&
                transfersQuery.currentData.pagination.totalPage > 1 && (
                  <div className="flex items-center justify-between border-t border-[#362168] px-4 py-3 text-xs text-slate-400">
                    <span>
                      Page {transfersPage} of {transfersQuery.currentData.pagination.totalPage}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={transfersPage <= 1 || transfersQuery.isFetching}
                        onClick={() => setTransfersPage((page) => page - 1)}
                        className="rounded-lg border border-[#493274] px-3 py-2 disabled:opacity-40"
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        disabled={
                          transfersPage >= transfersQuery.currentData.pagination.totalPage ||
                          transfersQuery.isFetching
                        }
                        onClick={() => setTransfersPage((page) => page + 1)}
                        className="rounded-lg border border-[#493274] px-3 py-2 disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
            </div>
          )}
        </section>
      )}
      {confirmReset && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
          <section className="w-full max-w-md rounded-2xl border border-[#493274] bg-[#1b0b3b] p-5 shadow-2xl">
            <h2 className="text-base font-bold text-white">Reset agency password?</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              A new password will be emailed to {agency.owner.email ?? agency.contact}; the old
              password will stop working.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={resetState.isLoading}
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-[#493274] px-4 py-2.5 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={resetState.isLoading}
                onClick={() => void reset()}
                className="rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-bold text-[#130538] disabled:opacity-50"
              >
                {resetState.isLoading ? "Sending…" : "Send new password"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default AgencyDetailsPage;

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#362168]/70 bg-[#130538]/40 p-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1.5 break-words text-xs font-semibold text-slate-200">{value || "—"}</p>
    </div>
  );
}
function Document({ label, path }: { label: string; path: string }) {
  const src = getImageUrl(path);
  return (
    <div>
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      {src ? (
        <a href={src} target="_blank" rel="noreferrer">
          <img
            src={src}
            alt={label}
            className="aspect-[4/3] w-full rounded-xl border border-[#493274] object-cover"
          />
        </a>
      ) : (
        <div className="grid aspect-[4/3] place-items-center rounded-xl border border-dashed border-[#493274] text-xs text-slate-500">
          Not provided
        </div>
      )}
    </div>
  );
}
function Pill({ value }: { value: string }) {
  const style =
    value === "APPROVED" || value === "ACTIVE" || value === "CREDITED"
      ? "border-emerald-300/20 text-emerald-200"
      : value === "PENDING" || value === "HELD"
        ? "border-amber-300/20 text-amber-200"
        : "border-rose-300/20 text-rose-200";
  return (
    <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${style}`}>
      {value}
    </span>
  );
}
function Loading() {
  return (
    <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-400">
      <LoaderCircle className="h-4 w-4 animate-spin" /> Loading agency…
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return <p className="p-8 text-center text-xs text-slate-500">{text}</p>;
}
function QueryError({ retry }: { retry: () => void }) {
  return (
    <div className="p-8 text-center">
      <p className="text-sm text-rose-200">Could not load this section.</p>
      <button
        type="button"
        onClick={retry}
        className="mt-3 inline-flex items-center gap-2 text-xs text-cyan-100"
      >
        <RefreshCw className="h-3.5 w-3.5" /> Retry
      </button>
    </div>
  );
}
function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}
