import React from "react";
import { BadgeDollarSign, Clock3, Gem, RefreshCw, UsersRound, Wallet } from "lucide-react";
import { useGetAgencyOverviewQuery } from "@/api/agencyDashboardApi";
import { useGetAgencyMeQuery } from "@/api/agencyDashboardApi";
import { useAuth } from "@/hooks/useAuth";

export const AgencyDashboard: React.FC = () => {
  const { user } = useAuth();
  const overviewQuery = useGetAgencyOverviewQuery();
  const meQuery = useGetAgencyMeQuery();
  const overview = overviewQuery.currentData?.data;
  const agency = meQuery.currentData?.data;
  const agencyName = agency?.name ?? user?.agencyName ?? "Your agency";

  if (overviewQuery.isLoading || meQuery.isLoading) {
    return <div className="grid min-h-64 place-items-center text-sm text-slate-400">Loading your agency overview…</div>;
  }
  if (overviewQuery.isError || meQuery.isError || !overview || !agency) {
    return (
      <section className="rounded-2xl border border-rose-400/20 bg-[#1F1142] p-6">
        <h1 className="text-lg font-bold text-white">Agency overview is unavailable</h1>
        <p className="mt-1 text-sm text-slate-400">We couldn’t load the latest agency data. Please try again.</p>
        <button type="button" onClick={() => { void overviewQuery.refetch(); void meQuery.refetch(); }} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2 text-sm font-bold text-[#130538]">
          <RefreshCw className="h-4 w-4" /> Retry
        </button>
      </section>
    );
  }

  const cards = [
    { label: "Active hosts", value: overview.activeHosts, icon: UsersRound, tone: "text-cyan-200 bg-cyan-300/10" },
    { label: "Pending requests", value: overview.pendingRequests, icon: Clock3, tone: "text-amber-200 bg-amber-300/10" },
    { label: "Host coins this month", value: overview.currentMonth.totalHostCoins, icon: Gem, tone: "text-indigo-200 bg-indigo-300/10" },
    { label: `Estimated commission · ${overview.currentMonth.percent}%`, value: overview.currentMonth.estimatedCoins, icon: BadgeDollarSign, tone: "text-emerald-200 bg-emerald-300/10" },
    { label: "Agency coin balance", value: overview.coins, icon: Wallet, tone: "text-cyan-200 bg-cyan-300/10" },
    { label: "Seller stock", value: overview.sellerDiamonds, icon: Gem, tone: "text-fuchsia-200 bg-fuchsia-300/10" },
  ];

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-200/70">Agency workspace</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">Welcome back, {agencyName}</h1>
          <p className="mt-1 text-sm text-slate-400">Your roster, monthly earnings and seller inventory at a glance.</p>
        </div>
        <span className="w-fit rounded-full border border-emerald-300/20 bg-emerald-300/[0.07] px-3 py-1.5 text-xs font-semibold text-emerald-200">{overview.status}</span>
      </header>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <article key={label} className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-lg shadow-black/10">
            <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}><Icon className="h-5 w-5" /></span>
            <p className="mt-4 text-xs font-medium text-slate-400">{label}</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-white">{Number(value).toLocaleString("en-US")}</p>
          </article>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[1.4fr_1fr]">
        <article className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Current month · {overview.currentMonth.month}</p>
              <h2 className="mt-2 text-2xl font-bold text-white">{overview.currentMonth.hostCount} eligible hosts</h2>
              <p className="mt-1 text-sm text-slate-400">Commission is paid by the admin on the 1st of next month. Hosts’ coins are not reduced.</p>
            </div>
            <span className="rounded-xl border border-cyan-300/20 bg-cyan-300/[0.06] px-3 py-2 text-sm font-bold text-cyan-100">{overview.currentMonth.percent}% rate</span>
          </div>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#130538]">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-indigo-400" style={{ width: `${Math.min(100, Math.max(0, overview.currentMonth.percentWithActiveHosts))}%` }} />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {overview.slabs.map((slab) => (
              <span key={slab.minHosts} className={`rounded-lg border px-3 py-2 text-xs ${slab.minHosts <= overview.currentMonth.hostCount ? "border-cyan-300/30 bg-cyan-300/[0.08] text-cyan-100" : "border-[#362168] text-slate-400"}`}>
                {slab.minHosts}+ hosts · {slab.percent}%
              </span>
            ))}
          </div>
        </article>
        <article className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Last earning</p>
          {overview.lastEarning ? (
            <>
              <h2 className="mt-2 text-2xl font-bold text-white">{overview.lastEarning.month}</h2>
              <p className="mt-2 text-sm text-slate-400">{overview.lastEarning.percent}% commission · {overview.lastEarning.hostCount} hosts</p>
              <p className="mt-5 text-3xl font-bold text-emerald-200">{overview.lastEarning.agencyCoins.toLocaleString("en-US")} coins</p>
              <span className={`mt-3 inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold ${overview.lastEarning.status === "CREDITED" ? "border-emerald-300/20 bg-emerald-300/[0.07] text-emerald-200" : "border-amber-300/20 bg-amber-300/[0.07] text-amber-200"}`}>{overview.lastEarning.status}</span>
            </>
          ) : <p className="mt-4 text-sm text-slate-400">Your first monthly earning will appear here.</p>}
          {overview.heldCoins > 0 && <p className="mt-4 text-xs text-amber-200">{overview.heldCoins.toLocaleString("en-US")} coins currently held.</p>}
        </article>
      </section>
    </div>
  );
};

export default AgencyDashboard;
