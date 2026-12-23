import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarRange, ChevronRight, RefreshCw } from "lucide-react";
import { useGetAdminGameConfigQuery, useGetAdminGameRoundsQuery } from "@/api/gamesApi";
import { EmptyState } from "@/components/common/EmptyState";
import { PageLoader } from "@/components/common/PageLoader";
import { formatDate } from "@/lib/date";
import type { GameAdminRound } from "@/features/games/game.types";
import {
  GameError,
  GamePageTitle,
  GamePagination,
  PhaseBadge,
  coin,
  gamePath,
  isoDate,
} from "@/features/games/admin/shared";

const PAGE_SIZE = 20;

export const GameRoundsPage: React.FC = () => {
  const { gameType = "" } = useParams<{ gameType: string }>();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const { data: response, isLoading, isFetching, error, refetch } = useGetAdminGameRoundsQuery(
    {
      gameType,
      page,
      limit,
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
    },
    { skip: !gameType || Boolean(from && to && from > to), pollingInterval: page === 1 ? 5000 : 0 }
  );
  const { data: configResponse } = useGetAdminGameConfigQuery({ gameType }, { skip: !gameType });
  const rounds = response?.data ?? [];
  const optionColors = new Map((configResponse?.data.options ?? []).map((option) => [option.key, option.color]));

  if (!gameType) return <EmptyState title="Missing game type" description="Choose a game to view rounds." />;
  return (
    <div className="space-y-6">
      <GamePageTitle
        title={`${configResponse?.data.name ?? gameType.replaceAll("_", " ")} · Rounds`}
        description="Inspect settled and active rounds, coin totals and result fairness. Page one refreshes every five seconds."
        gameType={gameType}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-[10px] font-semibold text-slate-400">
              <CalendarRange className="h-3.5 w-3.5" /> From
              <input type="date" value={from.slice(0, 10)} onChange={(event) => {
                setPage(1);
                setFrom(event.target.value ? isoDate(event.target.value) : "");
              }} className="rounded-lg border border-[#362168] bg-[#130538] px-2 py-2 text-xs text-white" />
            </label>
            <label className="flex items-center gap-2 text-[10px] font-semibold text-slate-400">
              To
              <input type="date" value={to.slice(0, 10)} onChange={(event) => {
                setPage(1);
                const value = event.target.value;
                setTo(value ? new Date(`${value}T23:59:59.999Z`).toISOString() : "");
              }} className="rounded-lg border border-[#362168] bg-[#130538] px-2 py-2 text-xs text-white" />
            </label>
            <button type="button" onClick={() => void refetch()} className="rounded-lg border border-[#362168] bg-[#1F1142] p-2 text-slate-300 hover:text-[#6DF8FB]" aria-label="Refresh rounds">
              <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            </button>
          </div>
        }
      />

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
              <thead className="bg-[#2A1A50]/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <tr>{["Round", "Started", "Phase", ...(gameType === "CAR_RACING" ? ["Lineup", "Circuit"] : []), "Winner", "Total bet", "Payout", "House profit", "Players", ""].map((item) => <th key={item} className="px-4 py-3">{item}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-[#362168]/50">
                {rounds.map((round) => <RoundRow key={round.roundId} round={round} gameType={gameType} optionColors={optionColors} />)}
                {!rounds.length && <tr><td colSpan={gameType === "CAR_RACING" ? 11 : 9} className="py-8"><EmptyState title="No rounds found" description="No round records match this date range." /></td></tr>}
              </tbody>
            </table>
          </div>
          <GamePagination
            pagination={response?.pagination}
            onPageChange={setPage}
            onLimitChange={(value) => { setPage(1); setLimit(value); }}
            disabled={isFetching}
          />
        </div>
      )}
    </div>
  );
};

function RoundRow({
  round,
  gameType,
  optionColors,
}: {
  round: GameAdminRound;
  gameType: string;
  optionColors: Map<string, string | undefined>;
}) {
  const totals = round.totals;
  const profit = round.houseProfit ?? (totals ? totals.totalBet - totals.totalPayout : null);
  return (
    <tr className="text-slate-200 transition hover:bg-[#2A1A50]/40">
      <td className="px-4 py-3 font-mono font-bold text-white">#{round.roundNo}</td>
      <td className="px-4 py-3 text-slate-400">{formatDate(round.startedAt)}</td>
      <td className="px-4 py-3"><PhaseBadge phase={round.phase} /></td>
      {gameType === "CAR_RACING" && <td className="px-4 py-3 text-slate-300">{round.lineup?.join(", ") || "—"}</td>}
      {gameType === "CAR_RACING" && <td className="px-4 py-3 text-slate-300">{round.circuitMode || "—"}</td>}
      <td className="px-4 py-3">
        {round.winner ? (
          <span className="inline-flex items-center gap-2 font-semibold text-white">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: optionColors.get(round.winner) ?? "#6DF8FB" }} />
            {round.options.find((option) => option.key === round.winner)?.name ?? round.winner}
          </span>
        ) : <span className="text-slate-500">—</span>}
      </td>
      <td className="px-4 py-3 tabular-nums">{totals ? coin(totals.totalBet) : "—"}</td>
      <td className="px-4 py-3 tabular-nums">{totals ? coin(totals.totalPayout) : "—"}</td>
      <td className={`px-4 py-3 font-bold tabular-nums ${profit === null ? "text-slate-500" : profit >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
        {profit === null ? "—" : `${profit < 0 ? "−" : "+"}${coin(Math.abs(profit))}`}
      </td>
      <td className="px-4 py-3 tabular-nums">{totals?.playerCount ?? "—"}</td>
      <td className="px-4 py-3">
        <Link to={gamePath(gameType, `rounds/${encodeURIComponent(round.roundId)}`)} className="inline-flex items-center gap-1 rounded-lg border border-[#362168] px-2.5 py-1.5 font-bold text-[#6DF8FB] hover:bg-[#6DF8FB]/5">
          Inspect <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </td>
    </tr>
  );
}

export default GameRoundsPage;
