import React, { useEffect, useReducer, useState } from "react";
import { useParams } from "react-router-dom";
import { AlertCircle, Loader2, Wifi, WifiOff } from "lucide-react";
import { io } from "socket.io-client";
import { useGetPlayerGameStateQuery, usePlacePlayerGameBetMutation } from "@/api/gamesApi";
import { normalizeApiError } from "@/api/apiError";
import { APP_CONFIG } from "@/config/app.config";
import { useAuth } from "@/hooks/useAuth";
import { authStorage } from "@/services/auth/auth-storage";
import { setPublicGameAccessToken } from "@/services/auth/public-game-token";
import { CarRacingGame, newIdempotencyKey } from "@/features/games/car-racing";
import type {
  CarRacingViewState,
  PlaceBetInput,
  PlaceBetOutcome,
  Round,
} from "@/features/games/car-racing/types";
import type { GameStateSnapshot } from "@/features/games/game.types";

type LiveAction =
  | { type: "snapshot"; snapshot: GameStateSnapshot }
  | { type: "round.started"; round: Round }
  | { type: "round.running"; round: Round }
  | { type: "round.result"; round: Round; topWinners?: CarRacingViewState["topWinners"] }
  | { type: "pool"; pool?: CarRacingViewState["pool"]; playing?: number }
  | { type: "settled"; settled: NonNullable<CarRacingViewState["settled"]> };

function stateFromSnapshot(snapshot: GameStateSnapshot): CarRacingViewState {
  return {
    rules: snapshot.game,
    round: snapshot.round,
    pool: snapshot.pool,
    myBets: snapshot.myBets,
    balance: snapshot.balance,
    recentResults: snapshot.recentResults,
    playing: snapshot.playing,
    serverOffsetMs: new Date(snapshot.serverTime).getTime() - Date.now(),
    settled: snapshot.settled,
    topWinners: snapshot.topWinners,
    lastWin: snapshot.lastWin,
  };
}

function liveReducer(state: CarRacingViewState, action: LiveAction): CarRacingViewState {
  switch (action.type) {
    case "snapshot":
      return stateFromSnapshot(action.snapshot);
    case "round.started":
      return {
        ...state,
        round: action.round,
        pool: {},
        myBets: [],
        settled: null,
        topWinners: [],
      };
    case "round.running":
      return { ...state, round: action.round };
    case "round.result":
      return {
        ...state,
        round: action.round,
        topWinners: action.topWinners ?? [],
        recentResults: [
          { roundId: action.round.roundId, roundNo: action.round.roundNo, winner: action.round.winner },
          ...state.recentResults.filter((item) => item.roundId !== action.round.roundId),
        ].slice(0, 10),
      };
    case "pool":
      return {
        ...state,
        ...(action.pool ? { pool: action.pool } : {}),
        ...(action.playing !== undefined ? { playing: action.playing } : {}),
      };
    case "settled":
      return {
        ...state,
        settled: action.settled,
        balance: action.settled.balance ?? state.balance,
      };
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function isRound(value: unknown): value is Round {
  if (!isRecord(value)) return false;
  return (
    typeof value.roundId === "string" &&
    typeof value.roundNo === "number" &&
    ["BETTING", "RUNNING", "RESULT", "ENDED"].includes(String(value.phase)) &&
    typeof value.startedAt === "string" &&
    typeof value.betEndAt === "string" &&
    typeof value.runEndAt === "string" &&
    Array.isArray(value.options)
  );
}

function isSnapshot(value: unknown): value is GameStateSnapshot {
  if (!isRecord(value) || !isRecord(value.game)) return false;
  return (
    typeof value.game.gameType === "string" &&
    typeof value.game.enabled === "boolean" &&
    Array.isArray(value.game.options) &&
    (value.round === null || isRound(value.round)) &&
    typeof value.serverTime === "string" &&
    isRecord(value.pool) &&
    Array.isArray(value.myBets) &&
    typeof value.balance === "number" &&
    Array.isArray(value.recentResults) &&
    typeof value.playing === "number"
  );
}

function snapshotFromSocket(payload: unknown): GameStateSnapshot | null {
  if (!isRecord(payload)) return null;
  const data = isRecord(payload.data) ? payload.data : payload;
  return isSnapshot(data) ? data : null;
}

function eventRecord(payload: unknown): Record<string, unknown> | null {
  if (!isRecord(payload)) return null;
  return isRecord(payload.data) ? payload.data : payload;
}

function roundFromEvent(payload: unknown): Round | null {
  const event = eventRecord(payload);
  if (!event) return null;
  return isRound(event.round) ? event.round : isRound(event) ? event : null;
}

function readFragmentToken() {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.hash.replace(/^#/, "")).get("token");
}

export const PublicCarRacingPage: React.FC = () => {
  const { gameSlug = "" } = useParams<{ gameSlug: string }>();
  const { accessToken: sessionToken } = useAuth();
  const [initialAuth] = useState(() => {
    const fragment = readFragmentToken();
    const token = fragment || sessionToken || authStorage.getAccessToken() || "";
    setPublicGameAccessToken(token || null);
    return { token, fromFragment: Boolean(fragment) };
  });
  const accessToken = initialAuth.token;
  const fragmentToken = initialAuth.fromFragment;
  const gameType = gameSlug.replace(/-/g, "_").toUpperCase();
  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useGetPlayerGameStateQuery(
    { gameType },
    { skip: !accessToken || gameType !== "CAR_RACING", refetchOnReconnect: true, refetchOnFocus: true }
  );
  const [placeBetMutation] = usePlacePlayerGameBetMutation();

  useEffect(() => {
    if (fragmentToken) {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    }
    return () => setPublicGameAccessToken(null);
  }, [fragmentToken]);

  if (gameType !== "CAR_RACING") {
    return <PublicError title="Game not available" message="This public page currently supports Car Racing only." />;
  }
  if (!accessToken) {
    return <PublicError title="Sign-in required" message="Open this game from HugCall or provide a valid WebView access token." />;
  }
  if (isLoading) {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-[#0d0624] text-white">
        <div className="flex items-center gap-3 text-sm text-slate-300"><Loader2 className="h-5 w-5 animate-spin text-[#6DF8FB]" /> Connecting to Car Racing…</div>
      </div>
    );
  }
  if (error) {
    const info = normalizeApiError(error);
    return <PublicError title="Unable to load game" message={info.message} />;
  }
  const snapshot = response?.data;
  if (!snapshot) return <PublicError title="Game unavailable" message="The server returned no current game state." />;

  return (
    <LiveCarRacing
      gameType={gameType}
      accessToken={accessToken}
      initialSnapshot={snapshot}
      refreshSnapshot={async () => {
        const result = await refetch();
        return result.data?.data;
      }}
      placeBet={async (input) => {
        const result = await placeBetMutation({
          gameType,
          ...input,
          idempotencyKey: newIdempotencyKey(),
          source: { type: "OTHER", id: "WEBVIEW" },
        }).unwrap();
        return {
          ok: true,
          ...(typeof result.data.balance === "number" ? { balance: result.data.balance } : {}),
          ...(typeof result.data.optionTotal === "number" ? { optionTotal: result.data.optionTotal } : {}),
        };
      }}
    />
  );
};

function LiveCarRacing({
  gameType,
  accessToken,
  initialSnapshot,
  refreshSnapshot,
  placeBet,
}: {
  gameType: string;
  accessToken: string;
  initialSnapshot: GameStateSnapshot;
  refreshSnapshot: () => Promise<GameStateSnapshot | undefined>;
  placeBet: (input: PlaceBetInput) => Promise<PlaceBetOutcome>;
}) {
  const [state, dispatch] = useReducer(
    liveReducer,
    initialSnapshot,
    stateFromSnapshot
  );
  const [connection, setConnection] = useState<"connecting" | "connected" | "disconnected">("connecting");

  useEffect(() => {
    const socketOrigin = new URL(APP_CONFIG.apiUrl).origin;
    const socket = io(socketOrigin, {
      auth: { token: accessToken },
      reconnection: true,
      reconnectionAttempts: Infinity,
      timeout: 10000,
    });

    const join = () => {
      setConnection("connected");
      socket.emit("game:join", { gameType }, (ack: unknown) => {
        const snapshot = snapshotFromSocket(ack);
        if (snapshot) dispatch({ type: "snapshot", snapshot });
      });
    };
    const onDisconnect = () => setConnection("disconnected");
    const onConnectError = () => setConnection("disconnected");
    const onRoundStarted = (payload: unknown) => {
      const round = roundFromEvent(payload);
      if (round) dispatch({ type: "round.started", round });
    };
    const onRoundRunning = (payload: unknown) => {
      const round = roundFromEvent(payload);
      if (round) dispatch({ type: "round.running", round });
    };
    const onRoundResult = (payload: unknown) => {
      const round = roundFromEvent(payload);
      if (!round) return;
      const event = eventRecord(payload);
      const topWinners = event && Array.isArray(event.topWinners)
        ? event.topWinners as CarRacingViewState["topWinners"]
        : undefined;
      dispatch({ type: "round.result", round, topWinners });
    };
    const onPool = (payload: unknown) => {
      const event = eventRecord(payload);
      if (!event) return;
      const pool = isRecord(event.pool)
        ? event.pool as CarRacingViewState["pool"]
        : undefined;
      const playing = typeof event.playing === "number" ? event.playing : undefined;
      dispatch({ type: "pool", pool, playing });
    };
    const onBetSettled = (payload: unknown) => {
      const event = eventRecord(payload);
      if (!event || typeof event.roundId !== "string" || typeof event.won !== "boolean") return;
      if (typeof event.totalBet !== "number" || typeof event.payout !== "number") return;
      dispatch({
        type: "settled",
        settled: {
          roundId: event.roundId,
          won: event.won,
          totalBet: event.totalBet,
          payout: event.payout,
          balance: typeof event.balance === "number" ? event.balance : null,
        },
      });
    };

    socket.on("connect", join);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("game.round.started", onRoundStarted);
    socket.on("game.pool", onPool);
    socket.on("game.round.running", onRoundRunning);
    socket.on("game.round.result", onRoundResult);
    socket.on("game.bet.settled", onBetSettled);
    return () => {
      socket.disconnect();
    };
  }, [accessToken, gameType]);

  const onPlaceBet = async (input: PlaceBetInput): Promise<PlaceBetOutcome> => {
    try {
      const outcome = await placeBet(input);
      const latest = await refreshSnapshot();
      if (latest) dispatch({ type: "snapshot", snapshot: latest });
      return outcome;
    } catch (requestError) {
      const normalized = normalizeApiError(requestError);
      return {
        ok: false,
        errorType: normalized.errorType ?? (normalized.status === "FETCH_ERROR" ? "NETWORK" : "API_ERROR"),
        message: normalized.message,
      };
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#0d0624] sm:flex sm:items-center sm:justify-center sm:px-4 sm:py-6">
      <div className="relative mx-auto h-[100dvh] w-full max-w-md sm:h-[min(900px,calc(100dvh-3rem))]">
        <div className="absolute right-3 top-3 z-20 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/35 px-2.5 py-1 text-[9px] font-semibold text-white/70">
          {connection === "connected" ? <Wifi className="h-3 w-3 text-emerald-400" /> : <WifiOff className="h-3 w-3 text-amber-300" />}
          {connection === "connected" ? "Live" : connection === "connecting" ? "Connecting" : "Reconnecting"}
        </div>
        <CarRacingGame key={state.round?.roundId ?? "waiting"} state={state} onPlaceBet={onPlaceBet} title="Car Racing" />
      </div>
    </div>
  );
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

export default PublicCarRacingPage;
