import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ShieldBan, UserRound } from "lucide-react";
import { useGetAdminPlayerGameBetsQuery } from "@/api/gamesApi";
import { EmptyState } from "@/components/common/EmptyState";
import { PageLoader } from "@/components/common/PageLoader";
import { getImageUrl } from "@/lib/getImageUrl";
import { GameBlockDialog } from "@/features/games/admin/GameBlockDialog";
import {
  GameError,
  GamePageTitle,
  GamePagination,
  coin,
  dateTime,
  gamePath,
  isoDate,
} from "@/features/games/admin/shared";

const PAGE_SIZE = 25;

export const GamePlayerHistoryPage: React.FC = () => {
  const { gameType = "", userId = "" } = useParams<{ gameType: string; userId: string }>();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [blockOpen, setBlockOpen] = useState(false);
  const { data: response, isLoading, isFetching, error, refetch } = useGetAdminPlayerGameBetsQuery(
    {
      gameType,
      userId,
      page,
      limit,
      ...(status ? { status } : {}),
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
    },
    { skip: !gameType || !userId || Boolean(from && to && from > to) }
  );
  const bets = response?.data ?? [];
  const player = bets.find((bet) => bet.user)?.user;

  const setDate = (field: "from" | "to", value: string) => {
    setPage(1);
    if (!value) {
      (field === "from" ? setFrom : setTo)("");
      return;
    }
    const date = field === "to"
      ? new Date(`${value}T23:59:59.999Z`).toISOString()
      : isoDate(value);
    (field === "from" ? setFrom : setTo)(date);
  };

  if (!gameType || !userId) return <EmptyState title="Player history unavailable" description="A game type and user ID are required." />;
  return (
    <div className="space-y-6">
      <GamePageTitle
        title={`${player?.name ?? "Player"} · Game history`}
        description={`Review ${gameType.replaceAll("_", " ")} wagers and settlements for this player.`}
        gameType={gameType}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to={`/users/${encodeURIComponent(userId)}`} className="inline-flex items-center gap-2 rounded-lg border border-[#362168] bg-[#1F1142] px-3 py-2 text-xs font-semibold text-slate-300 hover:text-[#6DF8FB]">
              <UserRound className="h-3.5 w-3.5" /> User profile
            </Link>
            <button type="button" onClick={() => setBlockOpen(true)} className="inline-flex items-center gap-2 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-200 hover:bg-rose-500/15">
              <ShieldBan className="h-3.5 w-3.5" /> Block from games
            </button>
          </div>
        }
      />

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#362168] bg-[#1F1142] p-4">
        <label className="space-y-1 text-[10px] font-semibold text-slate-400">
          Status
          <select value={status} onChange={(event) => { setPage(1); setStatus(event.target.value); }} className="block rounded-lg border border-[#362168] bg-[#130538] px-3 py-2 text-xs text-white">
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="WON">Won</option>
            <option value="LOST">Lost</option>
          </select>
        </label>
        <label className="space-y-1 text-[10px] font-semibold text-slate-400">
          From
          <input type="date" value={from.slice(0, 10)} onChange={(event) => setDate("from", event.target.value)} className="block rounded-lg border border-[#362168] bg-[#130538] px-3 py-2 text-xs text-white" />
        </label>
        <label className="space-y-1 text-[10px] font-semibold text-slate-400">
          To
          <input type="date" value={to.slice(0, 10)} onChange={(event) => setDate("to", event.target.value)} className="block rounded-lg border border-[#362168] bg-[#130538] px-3 py-2 text-xs text-white" />
        </label>
        <span className="ml-auto text-[10px] text-slate-500">User ID: <code className="text-slate-300">{userId}</code></span>
      </div>
      {from && to && from > to ? (
        <p className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-3 text-xs text-rose-200">Start date must be before end date.</p>
      ) : isLoading ? (
        <PageLoader />
      ) : error ? (
        <GameError error={error} onRetry={() => void refetch()} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-xs">
              <thead className="bg-[#2A1A50]/60 text-[10px] uppercase tracking-wider text-slate-400">
                <tr>{["Round", "Player", "Option", "Bet", "Multiplier", "Status", "Payout", "Date"].map((item) => <th key={item} className="px-4 py-3">{item}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-[#362168]/50">
                {bets.map((bet, index) => (
                  <tr key={bet._id ?? bet.betId ?? `${bet.round?.roundId}-${index}`} className="hover:bg-[#2A1A50]/35">
                    <td className="px-4 py-3">
                      {bet.round?.roundId ? <Link to={gamePath(gameType, `rounds/${encodeURIComponent(bet.round.roundId)}`)} className="font-mono font-bold text-[#6DF8FB]">#{bet.round.roundNo}</Link> : <span className="text-slate-500">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {bet.user?.image ? <img src={getImageUrl(bet.user.image)} alt="" className="h-7 w-7 rounded-full object-cover" /> : <span className="h-7 w-7 rounded-full bg-[#362168]" />}
                        <span className="font-semibold text-white">{bet.user?.name ?? player?.name ?? userId}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-200">{bet.option === "STAKE" ? "Stake" : bet.option}</td>
                    <td className="px-4 py-3 tabular-nums text-slate-200">{coin(bet.amount)}</td>
                    <td className="px-4 py-3 tabular-nums text-slate-400">{bet.multiplier !== undefined ? `${bet.multiplier}×` : "—"}</td>
                    <td className="px-4 py-3"><span className={`rounded-full border px-2 py-1 text-[10px] font-bold ${bet.status === "WON" ? "border-emerald-500/25 bg-emerald-500/5 text-emerald-300" : bet.status === "LOST" ? "border-rose-500/20 bg-rose-500/5 text-rose-300" : "border-amber-500/25 bg-amber-500/5 text-amber-300"}`}>{bet.status}</span></td>
                    <td className="px-4 py-3 font-bold tabular-nums text-white">{coin(bet.payout)}</td>
                    <td className="px-4 py-3 text-slate-400">{dateTime(bet.createdAt)}</td>
                  </tr>
                ))}
                {!bets.length && <tr><td colSpan={8} className="py-8"><EmptyState title="No game bets found" description="No bets match this player and filter." /></td></tr>}
              </tbody>
            </table>
          </div>
          <GamePagination pagination={response?.pagination} onPageChange={setPage} onLimitChange={(value) => { setPage(1); setLimit(value); }} disabled={isFetching} />
        </div>
      )}
      <GameBlockDialog key={userId} isOpen={blockOpen} userId={userId} onClose={() => setBlockOpen(false)} />
    </div>
  );
};

export default GamePlayerHistoryPage;
