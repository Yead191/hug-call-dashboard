import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Check, Copy, ExternalLink, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { useGetAdminGameRoundQuery } from "@/api/gamesApi";
import { EmptyState } from "@/components/common/EmptyState";
import { PageLoader } from "@/components/common/PageLoader";
import { getImageUrl } from "@/lib/getImageUrl";
import {
  Card,
  GameError,
  GamePageTitle,
  GamePagination,
  PhaseBadge,
  coin,
  dateTime,
  gamePath,
} from "@/features/games/admin/shared";

const PAGE_SIZE = 25;

export const GameRoundDetailsPage: React.FC = () => {
  const { gameType = "", roundId = "" } = useParams<{ gameType: string; roundId: string }>();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const { data: response, isLoading, isFetching, error, refetch } = useGetAdminGameRoundQuery(
    { gameType, roundId, page, limit },
    { skip: !gameType || !roundId }
  );
  const detail = response?.data;
  const round = detail?.round ?? detail;
  const bets = detail?.bets ?? [];
  const verification = detail?.verification;
  const totals = round?.totals;
  const profit = round?.houseProfit ?? (totals ? totals.totalBet - totals.totalPayout : null);
  const options = round?.options ?? [];
  const pools = detail?.pool ?? {};
  const poolRows = gameType === "LUCKY_WHEEL"
    ? [{ key: "STAKE", name: "All stakes", color: "#6DF8FB" }]
    : options;

  if (!gameType || !roundId) return <EmptyState title="Round not found" description="The game type or round ID is missing." />;
  return (
    <div className="space-y-6">
      <GamePageTitle
        title={`Round #${round?.roundNo ?? roundId}`}
        description="Review the round settlement, option pools, fairness proof and individual bets."
        gameType={gameType}
        actions={<Link to={gamePath(gameType, "rounds")} className="rounded-lg border border-[#362168] bg-[#1F1142] px-3 py-2 text-xs font-bold text-slate-300 hover:text-[#6DF8FB]">Back to rounds</Link>}
      />
      {isLoading ? (
        <PageLoader />
      ) : error ? (
        <GameError error={error} onRetry={() => void refetch()} />
      ) : !detail || !round ? (
        <EmptyState title="Round data unavailable" description="The server returned no details for this round." />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <InfoTile label="Phase" value={<PhaseBadge phase={round.phase} />} />
            <InfoTile label="Winner" value={round.winner ? <WinnerName winner={round.winner} options={options} /> : "—"} />
            <InfoTile label="Total bet" value={totals ? coin(totals.totalBet) : "—"} />
            <InfoTile label="Total payout" value={totals ? coin(totals.totalPayout) : "—"} />
            <InfoTile label="House profit" value={profit === null ? "—" : <span className={profit >= 0 ? "text-emerald-300" : "text-rose-300"}>{profit < 0 ? "−" : "+"}{coin(Math.abs(profit))}</span>} />
            <InfoTile label="Bets / players" value={totals ? `${coin(totals.betCount)} / ${coin(totals.playerCount)}` : "—"} />
            <InfoTile label="Started" value={dateTime(round.startedAt)} />
            <InfoTile label="Settled" value={totals ? dateTime(round.resultEndAt) : "Pending"} />
            {gameType === "CAR_RACING" && <InfoTile label="Lineup" value={round.lineup?.join(", ") || "—"} />}
            {gameType === "CAR_RACING" && <InfoTile label="Circuit" value={round.circuitMode || "—"} />}
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <Card title={gameType === "LUCKY_WHEEL" ? "Wheel stakes" : "Pool by option"}>
              <div className="divide-y divide-[#362168]/50">
                {poolRows.map((option) => {
                  const pool = pools[option.key];
                  return (
                    <div key={option.key} className="flex items-center justify-between gap-3 px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: option.color ?? "#6DF8FB" }} />
                        <span className="text-xs font-semibold text-white">{option.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold tabular-nums text-[#6DF8FB]">{coin(pool?.amount)} coins</p>
                        <p className="text-[10px] text-slate-500">{coin(pool?.players)} players</p>
                      </div>
                    </div>
                  );
                })}
                {!options.length && <p className="p-5 text-xs text-slate-500">Option pool data unavailable.</p>}
              </div>
            </Card>

            <Card title="Provably fair verification" action={verification?.hashMatches ? <Check className="h-4 w-4 text-emerald-400" /> : <ShieldCheck className="h-4 w-4 text-slate-400" />}>
              <div className="space-y-3 p-4">
                <CopyValue label="Seed hash (published before bets)" value={round.seedHash} />
                <CopyValue label="Server seed (revealed after result)" value={round.serverSeed ?? "Not revealed yet"} />
                <div className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${verification?.hashMatches ? "border-emerald-500/25 bg-emerald-500/5 text-emerald-200" : "border-rose-500/20 bg-rose-500/5 text-rose-200"}`}>
                  {verification?.hashMatches ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                  <span>{verification ? (verification.hashMatches ? "Seed hash matches" : "Seed hash does not match") : "Verification is not available"}</span>
                </div>
                <p className="text-xs text-slate-400">Verified winner: <strong className="text-white">{verification?.winner ?? "—"}</strong></p>
              </div>
            </Card>
          </div>

          <Card title="Round bets" action={isFetching ? <span className="text-[10px] text-slate-500">Updating…</span> : undefined}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-xs">
                <thead className="bg-[#2A1A50]/60 text-[10px] uppercase tracking-wider text-slate-400">
                  <tr>{["Player", "Option", "Amount", "Multiplier", "Status", "Payout", "Source"].map((item) => <th key={item} className="px-4 py-3">{item}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-[#362168]/50">
                  {bets.map((bet, index) => {
                    const option = options.find((item) => item.key === bet.option);
                    return (
                      <tr key={bet._id ?? bet.betId ?? `${bet.user?._id}-${bet.option}-${index}`} className="hover:bg-[#2A1A50]/35">
                        <td className="px-4 py-3">
                          {bet.user?._id ? (
                            <Link to={gamePath(gameType, `players/${encodeURIComponent(bet.user._id)}`)} className="inline-flex items-center gap-2 font-semibold text-white hover:text-[#6DF8FB]">
                              <Avatar src={bet.user.image} name={bet.user.name} />
                              {bet.user.name} <ExternalLink className="h-3 w-3 text-slate-500" />
                            </Link>
                          ) : <span className="text-slate-400">Unknown player</span>}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-2 text-slate-200">
                            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: option?.color ?? "#6DF8FB" }} />
                            {option?.name ?? (bet.option === "STAKE" ? "Stake" : bet.option)}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold tabular-nums text-white">{coin(bet.amount)}</td>
                        <td className="px-4 py-3 tabular-nums text-slate-300">{bet.multiplier !== undefined ? `${bet.multiplier}×` : "—"}</td>
                        <td className="px-4 py-3"><span className={`rounded-full border px-2 py-1 text-[10px] font-bold ${bet.status === "WON" ? "border-emerald-500/25 bg-emerald-500/5 text-emerald-300" : bet.status === "LOST" ? "border-rose-500/20 bg-rose-500/5 text-rose-300" : "border-amber-500/25 bg-amber-500/5 text-amber-300"}`}>{bet.status}</span></td>
                        <td className="px-4 py-3 tabular-nums text-slate-200">{coin(bet.payout)}</td>
                        <td className="px-4 py-3 text-slate-400">{bet.source?.type ?? bet.sourceType ?? "OTHER"}{(bet.source?.id ?? bet.sourceId) ? ` · ${bet.source?.id ?? bet.sourceId}` : ""}</td>
                      </tr>
                    );
                  })}
                  {!bets.length && <tr><td colSpan={7} className="py-8"><EmptyState title="No bets in this round" description="This round has no visible bet records." /></td></tr>}
                </tbody>
              </table>
            </div>
            <GamePagination pagination={response?.pagination} onPageChange={setPage} onLimitChange={(value) => { setPage(1); setLimit(value); }} disabled={isFetching} />
          </Card>
        </>
      )}
    </div>
  );
};

function InfoTile({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-[#362168] bg-[#1F1142] p-4">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <div className="mt-2 text-sm font-bold tabular-nums text-white">{value}</div>
    </div>
  );
}

function WinnerName({ winner, options }: { winner: string; options: Array<{ key: string; name: string; color?: string }> }) {
  const option = options.find((item) => item.key === winner);
  return <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: option?.color ?? "#6DF8FB" }} />{option?.name ?? winner}</span>;
}

function CopyValue({ label, value }: { label: string; value?: string | null }) {
  const copy = async () => {
    if (!value || value === "Not revealed yet") return;
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      toast.error("Clipboard access is unavailable in this browser.");
    }
  };
  return (
    <div className="rounded-xl border border-[#362168] bg-[#130538]/70 p-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
        <button type="button" onClick={() => void copy()} disabled={!value || value === "Not revealed yet"} className="text-slate-400 hover:text-[#6DF8FB] disabled:opacity-30" aria-label={`Copy ${label}`}><Copy className="h-3.5 w-3.5" /></button>
      </div>
      <p className="mt-1 break-all font-mono text-[11px] leading-relaxed text-slate-200">{value || "—"}</p>
    </div>
  );
}

function Avatar({ src, name }: { src?: string; name?: string }) {
  return src ? <img src={getImageUrl(src)} alt="" className="h-7 w-7 rounded-full object-cover" /> : <span className="grid h-7 w-7 place-items-center rounded-full bg-[#362168] text-[10px] font-bold text-[#6DF8FB]">{name?.slice(0, 1) ?? "?"}</span>;
}

export default GameRoundDetailsPage;
