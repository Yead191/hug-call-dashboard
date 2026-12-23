import React, { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { io } from "socket.io-client";
import {
  useGetPlayerGameResultsQuery,
  useGetPlayerGameStateQuery,
  usePlacePlayerGameBetMutation,
} from "@/api/gamesApi";
import { normalizeApiError } from "@/api/apiError";
import { APP_CONFIG } from "@/config/app.config";
import { useAuth } from "@/hooks/useAuth";
import { authStorage } from "@/services/auth/auth-storage";
import { setPublicGameAccessToken } from "@/services/auth/public-game-token";
import { HugRacingGame } from "@/features/games/hug-racing/HugRacingGame";
import type { HugRacingLiveController } from "@/features/games/hug-racing/HugRacingGame";
import { newIdempotencyKey } from "@/features/games/shared/utils";
import type { GameStateSnapshot } from "@/features/games/game.types";
import type { GameRound, Pool, RecentResult, SettledResult, TopWinner } from "@/features/games/shared/types";

function readFragmentToken() {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.hash.replace(/^#/, "")).get("token");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function isCarSnapshot(value: unknown): value is GameStateSnapshot {
  if (!isRecord(value) || !isRecord(value.game)) return false;
  return (
    value.game.gameType === "CAR_RACING" &&
    typeof value.game.enabled === "boolean" &&
    Array.isArray(value.game.options) &&
    typeof value.serverTime === "string" &&
    Number.isFinite(value.balance) &&
    Array.isArray(value.myBets) &&
    Array.isArray(value.recentResults)
  );
}

function eventRecord(payload: unknown): Record<string, unknown> | null {
  if (!isRecord(payload)) return null;
  return isRecord(payload.data) ? payload.data : payload;
}

function isCarRound(value: unknown): value is GameRound {
  if (!isRecord(value)) return false;
  return (
    typeof value.roundId === "string" &&
    typeof value.roundNo === "number" &&
    ["BETTING", "RUNNING", "RESULT", "ENDED"].includes(String(value.phase)) &&
    typeof value.betEndAt === "string" &&
    typeof value.runEndAt === "string"
  );
}

function roundFromEvent(payload: unknown): GameRound | null {
  const event = eventRecord(payload);
  if (!event) return null;
  if (isCarRound(event.round)) return event.round;
  return isCarRound(event) ? event : null;
}

function isPool(value: unknown): value is Pool {
  return isRecord(value) && Object.values(value).every(
    (item) => isRecord(item) && Number.isFinite(item.amount) && Number.isFinite(item.players),
  );
}

function isSettled(value: unknown): value is SettledResult {
  return isRecord(value) &&
    typeof value.roundId === "string" &&
    typeof value.won === "boolean" &&
    Number.isFinite(value.totalBet) &&
    Number.isFinite(value.payout) &&
    (value.balance === null || Number.isFinite(value.balance));
}

function isTopWinners(value: unknown): value is TopWinner[] {
  return Array.isArray(value) && value.every(
    (winner) => isRecord(winner) && typeof winner.payout === "number",
  );
}

function mergeRound(current: GameRound | null, incoming: GameRound): GameRound {
  if (!current || current.roundId !== incoming.roundId) return incoming;
  return { ...current, ...incoming };
}

export function LiveCarRacingHost() {
  const { accessToken: sessionToken, role } = useAuth();
  const [initialAuth] = useState(() => {
    const fragmentToken = readFragmentToken();
    const token = fragmentToken || sessionToken || authStorage.getAccessToken() || "";
    setPublicGameAccessToken(token || null);
    return { token, fromFragment: Boolean(fragmentToken) };
  });
  const accessToken = initialAuth.token;
  if (accessToken) setPublicGameAccessToken(accessToken);
  const canBet = role !== "SUPER_ADMIN" && role !== "SUB_ADMIN" && role !== "ADMIN";
  const { data, isLoading, error, refetch } = useGetPlayerGameStateQuery(
    { gameType: "CAR_RACING" },
    { skip: !accessToken, refetchOnReconnect: true, refetchOnFocus: false },
  );
  const { data: resultsResponse } = useGetPlayerGameResultsQuery(
    { gameType: "CAR_RACING", limit: 5 },
    { skip: !accessToken, refetchOnReconnect: false, refetchOnFocus: false },
  );
  const [placeBetMutation] = usePlacePlayerGameBetMutation();
  const [snapshot, setSnapshot] = useState<GameStateSnapshot | null>(null);
  const snapshotRef = useRef<GameStateSnapshot | null>(null);
  const resultsRef = useRef<RecentResult[]>([]);
  const listenersRef = useRef(new Set<(view: { snapshot: GameStateSnapshot; results: RecentResult[]; canBet: boolean }) => void>());
  const serverClockRef = useRef({ source: "", receivedAt: 0 });

  const rememberServerClock = (serverTime?: string) => {
    if (!serverTime || !Number.isFinite(Date.parse(serverTime))) return;
    if (serverTime === serverClockRef.current.source) return;
    serverClockRef.current = { source: serverTime, receivedAt: Date.now() };
  };

  const liveServerTime = (fallback?: string) => {
    const source = serverClockRef.current.source || fallback || "";
    const parsed = Date.parse(source);
    if (!source || !Number.isFinite(parsed) || !serverClockRef.current.receivedAt) return fallback || source;
    return new Date(parsed + (Date.now() - serverClockRef.current.receivedAt)).toISOString();
  };

  const withLiveClock = (next: GameStateSnapshot): GameStateSnapshot => ({
    ...next,
    serverTime: liveServerTime(next.serverTime),
  });

  useEffect(() => {
    setPublicGameAccessToken(accessToken || null);
    if (initialAuth.fromFragment) {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    }
    return () => setPublicGameAccessToken(null);
  }, [accessToken, initialAuth.fromFragment]);

  useEffect(() => {
    if (data?.data && isCarSnapshot(data.data)) {
      rememberServerClock(data.data.serverTime);
      snapshotRef.current = data.data;
      setSnapshot(data.data);
    }
  }, [data]);

  useEffect(() => {
    resultsRef.current = resultsResponse?.data ?? snapshotRef.current?.recentResults ?? [];
    if (snapshotRef.current) {
      listenersRef.current.forEach((listener) =>
        listener({ snapshot: withLiveClock(snapshotRef.current as GameStateSnapshot), results: resultsRef.current, canBet }),
      );
    }
  }, [resultsResponse, canBet, snapshot]);

  const publish = (next: GameStateSnapshot) => {
    rememberServerClock(next.serverTime);
    snapshotRef.current = next;
    setSnapshot(next);
    const viewSnapshot = withLiveClock(next);
    listenersRef.current.forEach((listener) =>
      listener({ snapshot: viewSnapshot, results: resultsRef.current.length ? resultsRef.current : next.recentResults, canBet }),
    );
  };

  useEffect(() => {
    if (!accessToken) return;
    const socket = io(new URL(APP_CONFIG.apiUrl).origin, {
      auth: { token: accessToken },
      reconnection: true,
      reconnectionAttempts: Infinity,
      timeout: 10000,
    });

    let lastSequence: number | null = null;
    let refreshInFlight = false;

    const refreshSnapshot = async () => {
      if (refreshInFlight) return;
      refreshInFlight = true;
      try {
        const result = await refetch();
        if (result.data?.data && isCarSnapshot(result.data.data)) publish(result.data.data);
      } finally {
        refreshInFlight = false;
      }
    };

    const acceptSequence = (payload: unknown) => {
      const event = eventRecord(payload);
      const sequence = event && typeof event.sequence === "number" ? event.sequence : null;
      if (sequence === null) return true;
      if (lastSequence !== null && sequence > lastSequence + 1) {
        lastSequence = sequence;
        void refreshSnapshot();
        return false;
      }
      if (lastSequence !== null && sequence <= lastSequence) return false;
      lastSequence = sequence;
      return true;
    };

    const join = () => {
      socket.emit("game:join", { gameType: "CAR_RACING" }, (ack: unknown) => {
        const payload = isRecord(ack) && isRecord(ack.data) ? ack.data : ack;
        if (isCarSnapshot(payload)) publish(payload);
        else void refreshSnapshot();
      });
    };

    socket.on("connect", join);
    socket.on("game.round.started", (payload: unknown) => {
      if (!acceptSequence(payload)) return;
      const current = snapshotRef.current;
      const round = roundFromEvent(payload);
      if (!current || !round) {
        void refreshSnapshot();
        return;
      }
      const event = eventRecord(payload);
      publish({
        ...current,
        round,
        pool: event && isPool(event.pool) ? event.pool : {},
        myBets: [],
        settled: null,
        topWinners: [],
        playing: event && typeof event.playing === "number" ? event.playing : current.playing,
        serverTime: event && typeof event.serverTime === "string" ? event.serverTime : current.serverTime,
      });
    });
    socket.on("game.pool", (payload: unknown) => {
      if (!acceptSequence(payload)) return;
      const current = snapshotRef.current;
      const event = eventRecord(payload);
      if (!current || !event) return;
      publish({
        ...current,
        pool: isPool(event.pool) ? event.pool : current.pool,
        playing: typeof event.playing === "number" ? event.playing : current.playing,
      });
    });
    socket.on("game.round.running", (payload: unknown) => {
      if (!acceptSequence(payload)) return;
      const current = snapshotRef.current;
      const round = roundFromEvent(payload);
      if (!current || !round || !round.plan) {
        void refreshSnapshot();
        return;
      }
      publish({
        ...current,
        round: mergeRound(current.round, round),
      });
    });
    socket.on("game.round.result", (payload: unknown) => {
      if (!acceptSequence(payload)) return;
      const current = snapshotRef.current;
      const round = roundFromEvent(payload);
      const event = eventRecord(payload);
      if (!current || !round) {
        void refreshSnapshot();
        return;
      }
      const nextResult: RecentResult = {
        roundId: round.roundId,
        roundNo: round.roundNo,
        winner: round.winner,
        lineup: round.lineup,
        circuitMode: round.circuitMode,
      };
      const recentResults = [
        nextResult,
        ...current.recentResults.filter((item) => item.roundId !== round.roundId),
      ].slice(0, 5);
      resultsRef.current = recentResults;
      publish({
        ...current,
        round: mergeRound(current.round, round),
        recentResults,
        topWinners: event && isTopWinners(event.topWinners) ? event.topWinners : current.topWinners,
      });
    });
    socket.on("game.bet.settled", (payload: unknown) => {
      if (!acceptSequence(payload)) return;
      const current = snapshotRef.current;
      const event = eventRecord(payload);
      if (!current || !event || !isSettled(event)) return;
      publish({
        ...current,
        settled: event,
        balance: typeof event.balance === "number" ? event.balance : current.balance,
        lastWin: event.won ? event.payout : current.lastWin,
      });
    });
    const heartbeat = window.setInterval(() => {
      if (socket.connected) socket.emit("game:heartbeat", { gameType: "CAR_RACING" });
    }, 20000);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible" && socket.connected) join();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearInterval(heartbeat);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (socket.connected) socket.emit("game:leave", { gameType: "CAR_RACING" });
      socket.disconnect();
    };
  }, [accessToken, refetch]);

  const live = useMemo<HugRacingLiveController>(
    () => ({
      canBet,
      getView: () => {
        const current = snapshotRef.current;
        if (!current) return null;
        return {
          snapshot: withLiveClock(current),
          results: resultsRef.current.length ? resultsRef.current : current.recentResults,
          canBet,
        };
      },
      subscribe: (listener) => {
        listenersRef.current.add(listener);
        return () => listenersRef.current.delete(listener);
      },
      placeBet: async (option, amount) => {
        const current = snapshotRef.current;
        if (!current?.round) return { ok: false, message: "No active race." };
        try {
          await placeBetMutation({
            gameType: "CAR_RACING",
            roundId: current.round.roundId,
            option,
            amount,
            idempotencyKey: newIdempotencyKey(),
            source: { type: "OTHER" },
          }).unwrap();
          const latest = await refetch();
          if (latest.data?.data && isCarSnapshot(latest.data.data)) publish(latest.data.data);
          return { ok: true };
        } catch (requestError) {
          return { ok: false, message: normalizeApiError(requestError).message };
        }
      },
    }),
    [canBet, placeBetMutation, refetch],
  );

  if (!accessToken) {
    return <PublicError title="Sign-in required" message="Open this game from HugCall or provide a valid WebView access token." />;
  }
  if (isLoading) {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-[#0d0624] text-white">
        <div className="flex items-center gap-3 text-sm text-slate-300"><Loader2 className="h-5 w-5 animate-spin text-[#6DF8FB]" /> Connecting to game…</div>
      </div>
    );
  }
  if (error) {
    return <PublicError title="Unable to load game" message={normalizeApiError(error).message} />;
  }
  if (!snapshot) {
    return <PublicError title="Game unavailable" message="The server returned an invalid Car Racing state." />;
  }
  return <HugRacingGame live={live} />;
}

function PublicError({ title, message }: { title: string; message: string }) {
  return (
    <main className="grid min-h-[100dvh] place-items-center bg-[#0d0624] px-5 text-white">
      <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-gradient-to-br from-[#24134b] to-[#170b36] p-6 text-center shadow-2xl">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-rose-500/10 text-rose-300"><AlertCircle className="h-6 w-6" /></span>
        <h1 className="mt-4 text-lg font-extrabold">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-white/60">{message}</p>
      </div>
    </main>
  );
}

export default LiveCarRacingHost;
