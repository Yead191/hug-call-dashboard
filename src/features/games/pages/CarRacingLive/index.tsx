import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, RefreshCw } from "lucide-react";
import { io } from "socket.io-client";
import { useGetAdminCarRacingLiveQuery, useGetAdminGameConfigQuery } from "@/api/gamesApi";
import { EmptyState } from "@/components/common/EmptyState";
import { PageLoader } from "@/components/common/PageLoader";
import { APP_CONFIG } from "@/config/app.config";
import { useAuth } from "@/hooks/useAuth";
import { GameError, GamePageTitle, PhaseBadge, coin } from "@/features/games/admin/shared";

function remainingSeconds(endAt: string | undefined, serverTime: string, fetchedAt: number) {
  if (!endAt) return null;
  const elapsed = Date.now() - fetchedAt;
  const serverNow = Date.parse(serverTime) + elapsed;
  return Math.max(0, Math.ceil((Date.parse(endAt) - serverNow) / 1000));
}

export const CarRacingLivePage: React.FC = () => {
  const { accessToken } = useAuth();
  const { data, isLoading, isFetching, error, refetch, fulfilledTimeStamp } = useGetAdminCarRacingLiveQuery(
    undefined,
    { pollingInterval: 4000 },
  );
  const { data: configResponse } = useGetAdminGameConfigQuery({ gameType: "CAR_RACING" });
  const live = data?.data;
  const [tick, setTick] = useState(0);
  const names = useMemo(
    () => new Map((configResponse?.data.options ?? []).map((option) => [option.key, option.name])),
    [configResponse],
  );

  useEffect(() => {
    const timer = window.setInterval(() => setTick((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!accessToken) return;
    const socket = io(new URL(APP_CONFIG.apiUrl).origin, {
      auth: { token: accessToken },
      reconnection: true,
    });
    const refresh = () => {
      void refetch();
    };
    socket.on("connect", () => {
      socket.emit("game:join", { gameType: "CAR_RACING" });
    });
    socket.on("game.round.started", refresh);
    socket.on("game.pool", refresh);
    socket.on("game.round.running", refresh);
    socket.on("game.round.result", refresh);
    return () => {
      if (socket.connected) socket.emit("game:leave", { gameType: "CAR_RACING" });
      socket.disconnect();
    };
  }, [accessToken, refetch]);

  const race = live?.currentRace ?? null;
  const countdownEnd =
    race?.phase === "BETTING" ? race.betEndAt : race?.phase === "RUNNING" ? race.runEndAt : race?.resultEndAt;
  const countdown =
    live && countdownEnd
      ? remainingSeconds(countdownEnd, live.serverTime, fulfilledTimeStamp ?? Date.now())
      : null;
  void tick;

  return (
    <div className="space-y-6">
      <GamePageTitle
        title="Car Racing · Live monitor"
        description="Current race, player counts and pool. Refreshes every 4 seconds and after socket round events. Changes apply from the next race."
        gameType="CAR_RACING"
        actions={
          <button
            type="button"
            onClick={() => void refetch()}
            className="rounded-lg border border-[#362168] bg-[#1F1142] p-2 text-slate-300 hover:text-[#6DF8FB]"
            aria-label="Refresh live monitor"
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          </button>
        }
      />

      {isLoading ? (
        <PageLoader />
      ) : error ? (
        <GameError error={error} onRetry={() => void refetch()} />
      ) : !live ? (
        <EmptyState title="Live data unavailable" description="The server returned no live Car Racing state." />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Tile label="Status" value={live.enabled ? "ON" : "OFF"} hint={live.phase} />
            <Tile label="Registered players" value={coin(live.players.totalRegistered)} />
            <Tile label="Active now" value={coin(live.players.activeNow)} />
            <Tile label="In current race" value={coin(live.players.inCurrentRace)} />
          </div>

          {!race ? (
            <EmptyState
              title="No current race"
              description="No round has started yet. This usually means the game was off."
              icon={Activity}
            />
          ) : (
            <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold text-white">Round #{race.roundNo}</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    {race.circuitMode ?? "—"} · source {race.circuitModeSource ?? "—"} · track {race.trackEnabled === false ? "off" : "on"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <PhaseBadge phase={race.phase} />
                  <span className="rounded-lg border border-[#362168] px-3 py-1.5 text-xs font-bold text-[#6DF8FB]">
                    {countdown === null ? "—" : `${countdown}s`}
                  </span>
                </div>
              </div>
              <p className="mt-4 text-xs text-slate-400">
                Lineup: {(race.lineup ?? []).map((key) => names.get(key) ?? key).join(" · ") || "—"}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {(race.lineup ?? []).map((key) => {
                  const pool = race.pool?.[key];
                  const option = race.options?.find((item) => item.key === key);
                  return (
                    <div key={key} className="rounded-xl border border-[#362168] bg-[#130538]/70 p-3">
                      <p className="text-xs font-bold text-white">{option?.name ?? names.get(key) ?? key}</p>
                      <p className="mt-1 text-[11px] text-slate-400">{option ? `${option.multiplier}x` : key}</p>
                      <p className="mt-2 text-xs font-semibold text-[#6DF8FB]">{coin(pool?.amount)} · {coin(pool?.players)} players</p>
                    </div>
                  );
                })}
              </div>
              {race.winner && (
                <p className="mt-4 text-xs text-emerald-300">Winner: {names.get(race.winner) ?? race.winner}</p>
              )}
            </section>
          )}

          <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-xl">
            <h2 className="font-bold text-white">Previous race</h2>
            {live.previousRace ? (
              <p className="mt-2 text-xs text-slate-300">
                Round #{live.previousRace.roundNo} · {live.previousRace.circuitMode ?? "—"} · winner{" "}
                {live.previousRace.winner ? names.get(live.previousRace.winner) ?? live.previousRace.winner : "—"}
                {live.previousRace.lineup?.length ? ` · ${live.previousRace.lineup.join(", ")}` : ""}
              </p>
            ) : (
              <p className="mt-2 text-xs text-slate-500">No previous race yet.</p>
            )}
            <Link to="/games/car-racing" className="mt-4 inline-flex text-xs font-bold text-[#6DF8FB]">
              Open player screen
            </Link>
          </section>
        </>
      )}
    </div>
  );
};

function Tile({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-2 text-lg font-black text-white">{value}</p>
      {hint && <p className="mt-1 text-[11px] text-slate-400">{hint}</p>}
    </div>
  );
}

export default CarRacingLivePage;
