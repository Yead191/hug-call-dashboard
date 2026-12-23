import React from "react";
import { Link } from "react-router-dom";
import { Activity, CalendarClock, Gamepad2, ShieldBan, SlidersHorizontal } from "lucide-react";
import { useGetAdminGameConfigsQuery } from "@/api/gamesApi";
import { EmptyState } from "@/components/common/EmptyState";
import { PageLoader } from "@/components/common/PageLoader";
import { GameError, coin, dateTime, gamePath } from "@/features/games/admin/shared";

function gameTitle(gameType: string, name?: string) {
  return name || gameType.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export const GameListPage: React.FC = () => {
  const { data: response, isLoading, isFetching, error, refetch } = useGetAdminGameConfigsQuery();
  const games = response?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#6DF8FB]/20 bg-[#6DF8FB]/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#6DF8FB]">
            <Gamepad2 className="h-3.5 w-3.5" /> Game operations
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">Games Control Center</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            Review live game configuration, fairness and performance before enabling play.
          </p>
        </div>
        <Link
          to="/games/blocks"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-200 transition hover:border-rose-400/50 hover:bg-rose-500/15"
        >
          <ShieldBan className="h-4 w-4" /> Blocked players
        </Link>
      </div>

      {isLoading ? (
        <PageLoader />
      ) : error ? (
        <GameError error={error} onRetry={() => void refetch()} />
      ) : games.length === 0 ? (
        <EmptyState
          title="No game configurations yet"
          description="The game service has not returned any configurations. New games should remain disabled until reviewed."
          icon={Gamepad2}
        />
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {games.map((game) => {
            const enabledWeight = game.options
              .filter((item) => item.enabled)
              .reduce((sum, item) => sum + item.weight, 0);
            return (
            <article
              key={game.gameType}
              className="group relative overflow-hidden rounded-3xl border border-[#362168] bg-gradient-to-br from-[#24134b] via-[#1F1142] to-[#170b36] p-5 shadow-xl transition hover:border-[#6DF8FB]/35"
            >
              <div className="pointer-events-none absolute -right-10 -top-14 h-44 w-44 rounded-full bg-[#6DF8FB]/5 blur-3xl transition group-hover:bg-[#6DF8FB]/10" />
              <div className="relative flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl border border-[#6DF8FB]/15 bg-[#6DF8FB]/10 text-[#6DF8FB]">
                    <Gamepad2 className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">{game.gameType} · {game.mode ?? "PICK"}</p>
                    <h2 className="mt-1 text-lg font-extrabold text-white">{gameTitle(game.gameType, game.name)}</h2>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Game RTP <span className="font-bold text-slate-200">{typeof game.rtpPercent === "number" ? `${game.rtpPercent.toFixed(2)}%` : "—"}</span>
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${
                    game.enabled
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      : "border-slate-500/30 bg-slate-500/10 text-slate-300"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${game.enabled ? "bg-emerald-400" : "bg-slate-400"}`} />
                  {game.enabled ? "ON" : "OFF"}
                </span>
              </div>

              <div className="relative mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Metric label="Bet range" value={`${coin(game.minBet)} – ${coin(game.maxBet)}`} />
                <Metric label="Round cap" value={coin(game.maxBetPerRound)} />
                <Metric label="Round timing" value={`${game.bettingSeconds + game.runningSeconds + game.resultSeconds}s`} />
                <Metric label="Version" value={game.version ? `v${game.version}` : "—"} />
              </div>

              <div className="relative mt-5">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Options · RTP</p>
                  {isFetching && <span className="text-[10px] text-slate-500">Refreshing…</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {game.options.map((option) => {
                    const rtp =
                      game.rtp?.find((item) => item.key === option.key)?.rtpPercent ??
                      option.rtpPercent ??
                      option.rtp ??
                      (option.weight && enabledWeight > 0
                        ? option.multiplier * (option.weight / enabledWeight) * 100
                        : 0);
                    return (
                      <span
                        key={option.key}
                        className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] ${
                          rtp > 100
                            ? "border-rose-500/25 bg-rose-500/5 text-rose-200"
                            : rtp <= 97
                              ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-200"
                              : "border-amber-500/25 bg-amber-500/5 text-amber-200"
                        }`}
                      >
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: option.color ?? "#6DF8FB" }} />
                        {option.name}
                        <strong>{rtp.toFixed(2)}%</strong>
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#362168] pt-4">
                <p className="inline-flex items-center gap-1.5 text-[10px] text-slate-500">
                  <CalendarClock className="h-3.5 w-3.5" />
                  Updated {dateTime(game.updatedAt)}
                  {typeof game.updatedBy === "object" && game.updatedBy?.name ? ` · ${game.updatedBy.name}` : ""}
                </p>
                <div className="flex flex-wrap gap-2">
                  <CardLink to={`/games/${game.gameType.toLowerCase().replace(/_/g, "-")}`}>
                    Watch
                  </CardLink>
                  {game.gameType === "CAR_RACING" && (
                    <CardLink to={gamePath(game.gameType, "live")} icon={<Activity className="h-3.5 w-3.5" />}>
                      Live
                    </CardLink>
                  )}
                  <CardLink to={gamePath(game.gameType, "settings")} icon={<SlidersHorizontal className="h-3.5 w-3.5" />}>
                    Settings
                  </CardLink>
                  <CardLink to={gamePath(game.gameType, "reports")} icon={<Activity className="h-3.5 w-3.5" />}>
                    Reports
                  </CardLink>
                  <CardLink to={gamePath(game.gameType, "rounds")}>Rounds</CardLink>
                </div>
              </div>
            </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#362168]/80 bg-[#130538]/65 px-3 py-2.5">
      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 truncate text-xs font-bold tabular-nums text-slate-100">{value}</p>
    </div>
  );
}

function CardLink({
  to,
  icon,
  children,
}: {
  to: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1.5 rounded-lg border border-[#362168] bg-[#2A1A50]/60 px-3 py-2 text-[11px] font-bold text-slate-300 transition hover:border-[#6DF8FB]/40 hover:text-[#6DF8FB]"
    >
      {icon}
      {children}
    </Link>
  );
}

export default GameListPage;
