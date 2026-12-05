import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowUpRight, BarChart3, Crown, Medal, TrendingDown } from "lucide-react";
import { useGetAdminGameConfigQuery, useGetGameStatsQuery } from "@/api/gamesApi";
import { EmptyState } from "@/components/common/EmptyState";
import { PageLoader } from "@/components/common/PageLoader";
import { getImageUrl } from "@/lib/getImageUrl";
import type { GamePlayerSummary } from "@/features/games/game.types";
import {
  Card,
  DateRangeFields,
  GameError,
  GamePageTitle,
  StatTile,
  coin,
  gamePath,
  getPresetRange,
  isoDate,
} from "@/features/games/admin/shared";

export const GameReportsPage: React.FC = () => {
  const { gameType = "" } = useParams<{ gameType: string }>();
  const navigate = useNavigate();
  const [range, setRange] = useState(() => getPresetRange("today"));
  const { data: statsResponse, isLoading, error, refetch } = useGetGameStatsQuery(
    { gameType, ...range },
    { skip: !gameType || range.from > range.to }
  );
  const { data: configResponse } = useGetAdminGameConfigQuery(
    { gameType },
    { skip: !gameType }
  );
  const stats = statsResponse?.data;
  const config = configResponse?.data;
  const enabledWeight = (config?.options ?? [])
    .filter((option) => option.enabled)
    .reduce((sum, option) => sum + option.weight, 0);

  const setDate = (field: "from" | "to", value: string) => {
    if (!value) return;
    setRange((current) => ({
      ...current,
      [field]: field === "to"
        ? new Date(`${value}T23:59:59.999Z`).toISOString()
        : isoDate(value),
    }));
  };
  const setPreset = (preset: "today" | "7d" | "30d") => setRange(getPresetRange(preset));

  if (!gameType) return <EmptyState title="Missing game type" description="Choose a game to view its reports." />;

  return (
    <div className="space-y-6">
      <GamePageTitle
        title={`${config?.name ?? gameType.replaceAll("_", " ")} · Reports`}
        description="Monitor settled rounds, coin flow, RTP and player outcomes. Figures are coins, not currency."
        gameType={gameType}
        actions={
          <DateRangeFields
            from={range.from}
            to={range.to}
            onFrom={(value) => setDate("from", value)}
            onTo={(value) => setDate("to", value)}
            onPreset={setPreset}
          />
        }
      />

      {range.from > range.to && (
        <p className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-3 text-xs text-rose-200">Start date must be before end date.</p>
      )}
      {isLoading ? (
        <PageLoader />
      ) : error ? (
        <GameError error={error} onRetry={() => void refetch()} />
      ) : !stats ? (
        <EmptyState title="No report data" description="No settled game activity was returned for this date range." icon={BarChart3} />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile label="Total bet" value={coin(stats.totalBet)} detail="Coins wagered" />
            <StatTile label="Total payout" value={coin(stats.totalPayout)} tone="violet" detail="Coins paid to players" />
            <StatTile
              label="House profit"
              value={`${stats.houseProfit < 0 ? "−" : "+"}${coin(Math.abs(stats.houseProfit))}`}
              tone={stats.houseProfit < 0 ? "red" : "green"}
              detail="Settled total bet − payout"
            />
            <StatTile label="Actual RTP" value={stats.actualRtpPercent === null ? "—" : `${stats.actualRtpPercent.toFixed(2)}%`} tone="amber" detail="Settled payout ÷ bet" />
            <StatTile label="Rounds" value={coin(stats.rounds)} tone="violet" />
            <StatTile label="Bets" value={coin(stats.betCount)} />
            <StatTile label="Unique players" value={coin(stats.uniquePlayers)} tone="green" />
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <Card title="Wins by option vs configured chance">
              <div className="space-y-4 p-5">
                {(config?.options ?? []).map((option) => {
                  const wins = stats.winsByOption.find((item) => item.option === option.key)?.rounds ?? 0;
                  const maxWins = Math.max(1, ...stats.winsByOption.map((item) => item.rounds));
                  const chance = option.enabled && enabledWeight > 0
                    ? (option.weight / enabledWeight) * 100
                    : 0;
                  return (
                    <div key={option.key}>
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-white">{option.name}</span>
                        <span className="text-slate-400">{coin(wins)} wins <span className="mx-1 text-slate-600">·</span> {chance.toFixed(2)}% configured chance</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#130538]">
                        <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, (wins / maxWins) * 100)}%`, backgroundColor: option.color ?? "#6DF8FB" }} />
                      </div>
                    </div>
                  );
                })}
                {!config && <p className="text-xs text-slate-500">Game option config was unavailable.</p>}
              </div>
            </Card>

            <Card title="Settlement snapshot" action={<span className="text-[10px] text-slate-500">Selected period</span>}>
              <div className="grid grid-cols-2 gap-3 p-5">
                <MiniMetric label="Net house result" value={`${stats.houseProfit < 0 ? "−" : "+"}${coin(Math.abs(stats.houseProfit))}`} positive={stats.houseProfit >= 0} />
                <MiniMetric label="Average bet" value={coin(stats.betCount ? Math.round(stats.totalBet / stats.betCount) : 0)} />
                <MiniMetric label="Net player payout" value={coin(stats.totalPayout)} />
                <MiniMetric label="RTP movement" value={`${Number(stats.actualRtpPercent).toFixed(2)}%`} />
              </div>
            </Card>
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <PlayerTable
              title="Top winners"
              rows={stats.topWinners}
              icon={<Crown className="h-4 w-4 text-amber-300" />}
              onSelect={(userId) => navigate(gamePath(gameType, `players/${encodeURIComponent(userId)}`))}
            />
            <PlayerTable
              title="Top losers"
              rows={stats.topLosers}
              icon={<TrendingDown className="h-4 w-4 text-rose-300" />}
              onSelect={(userId) => navigate(gamePath(gameType, `players/${encodeURIComponent(userId)}`))}
            />
          </div>
        </>
      )}
    </div>
  );
};

function MiniMetric({ label, value, positive }: { label: string; value: string; positive?: boolean }) {
  return (
    <div className="rounded-xl border border-[#362168] bg-[#130538]/70 p-3">
      <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
      <p className={`mt-1 text-sm font-bold tabular-nums ${positive === undefined ? "text-white" : positive ? "text-emerald-300" : "text-rose-300"}`}>{value}</p>
    </div>
  );
}

function PlayerTable({
  title,
  rows,
  icon,
  onSelect,
}: {
  title: string;
  rows: GamePlayerSummary[];
  icon: React.ReactNode;
  onSelect: (userId: string) => void;
}) {
  return (
    <Card title={title} action={icon}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-xs">
          <thead className="bg-[#2A1A50]/60 text-[10px] uppercase tracking-wider text-slate-400">
            <tr>{["Player", "Total bet", "Payout", "Net"].map((item) => <th key={item} className="px-4 py-3">{item}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/60">
            {rows.map((row, index) => {
              const userId = row.user?._id;
              return (
                <tr
                  key={userId ?? index}
                  onClick={() => userId && onSelect(userId)}
                  className={userId ? "cursor-pointer transition hover:bg-[#2A1A50]/40" : ""}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {row.user?.image ? (
                        <img src={getImageUrl(row.user.image)} alt="" className="h-8 w-8 rounded-full object-cover" />
                      ) : (
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#362168] text-[10px] font-bold text-[#6DF8FB]">
                          {row.user?.name?.slice(0, 1) ?? <Medal className="h-3.5 w-3.5" />}
                        </span>
                      )}
                      <span className="font-semibold text-white">{row.user?.name ?? "Unknown player"}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-slate-300">{coin(row.totalBet)}</td>
                  <td className="px-4 py-3 tabular-nums text-slate-300">{coin(row.payout)}</td>
                  <td className={`px-4 py-3 font-bold tabular-nums ${row.net >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                    {row.net < 0 ? "−" : "+"}{coin(Math.abs(row.net))}
                    {userId && <ArrowUpRight className="ml-1 inline h-3 w-3" />}
                  </td>
                </tr>
              );
            })}
            {!rows.length && (
              <tr><td colSpan={4} className="py-8"><EmptyState title="No player results" description="No player totals are available for this period." /></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export default GameReportsPage;
