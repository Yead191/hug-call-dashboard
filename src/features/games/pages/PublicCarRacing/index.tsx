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
import { CarRacingGame } from "@/features/games/car-racing";
import { LuckyWheelGame } from "@/features/games/lucky-wheel/components/LuckyWheelGame";
import { Lucky28Game } from "@/features/games/lucky-28/components/Lucky28Game";
import { newIdempotencyKey } from "@/features/games/shared/utils";
import type { CarRacingViewState, RacePlan } from "@/features/games/car-racing/types";
import type { LuckyWheelViewState, WheelPlan } from "@/features/games/lucky-wheel/types";
import type { DrawPlan, Lucky28ViewState } from "@/features/games/lucky-28/types";
import type {
  GameRound,
  GameViewState,
  GameOption,
  MyBet,
  PlaceBetInput,
  PlaceBetOutcome,
  Pool,
  RecentResult,
  TopWinner,
} from "@/features/games/shared/types";
import type { GameStateSnapshot } from "@/features/games/game.types";

type GameType = "CAR_RACING" | "LUCKY_WHEEL" | "LUCKY_28";
type GamePlan = RacePlan | WheelPlan | DrawPlan;
type LiveRound = GameRound<GamePlan>;
type LiveState = GameViewState<GamePlan>;
type LiveSnapshot = GameStateSnapshot<GamePlan>;

type LiveAction =
  | { type: "snapshot"; snapshot: LiveSnapshot }
  | { type: "round.started"; round: LiveRound }
  | { type: "round.running"; round: LiveRound }
  | { type: "round.result"; round: LiveRound; topWinners?: TopWinner[] }
  | { type: "pool"; pool?: Pool; playing?: number }
  | { type: "settled"; settled: NonNullable<LiveState["settled"]> };

function stateFromSnapshot(snapshot: LiveSnapshot): LiveState {
  return {
    rules: snapshot.game,
    round: snapshot.round,
    pool: snapshot.pool,
    myBets: snapshot.myBets,
    balance: snapshot.balance,
    recentResults: snapshot.recentResults,
    playing: snapshot.playing,
    serverOffsetMs: Date.parse(snapshot.serverTime) - Date.now(),
    settled: snapshot.settled,
    topWinners: snapshot.topWinners,
    lastWin: snapshot.lastWin,
  };
}

function isSettled(value: unknown) {
  return value === null ||
    (isRecord(value) &&
      typeof value.roundId === "string" &&
      typeof value.won === "boolean" &&
      Number.isFinite(value.totalBet) &&
      Number.isFinite(value.payout) &&
      (value.balance === null || Number.isFinite(value.balance)));
}

function liveReducer(state: LiveState, action: LiveAction): LiveState {
  switch (action.type) {
    case "snapshot":
      return stateFromSnapshot(action.snapshot);
    case "round.started":
      return { ...state, round: action.round, pool: {}, myBets: [], settled: null, topWinners: [] };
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
      return { ...state, settled: action.settled, balance: action.settled.balance ?? state.balance };
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function isPool(value: unknown): value is Pool {
  return isRecord(value) && Object.values(value).every(
    (item) => isRecord(item) && Number.isFinite(item.amount) && Number.isFinite(item.players),
  );
}

function isGameOption(value: unknown): value is GameOption {
  return isRecord(value) &&
    typeof value.key === "string" &&
    typeof value.name === "string" &&
    Number.isFinite(value.multiplier) &&
    Number.isFinite(value.probability) &&
    (value.color === undefined || typeof value.color === "string") &&
    (value.image === undefined || typeof value.image === "string");
}

function isMyBet(value: unknown): value is MyBet {
  return isRecord(value) &&
    typeof value.option === "string" &&
    Number.isFinite(value.amount) &&
    Number.isFinite(value.payout) &&
    ["PENDING", "WON", "LOST"].includes(String(value.status));
}

function isRecentResult(value: unknown): value is RecentResult {
  return isRecord(value) &&
    typeof value.roundId === "string" &&
    typeof value.roundNo === "number" &&
    (value.winner === null || typeof value.winner === "string");
}

function isGamePlan(value: unknown, gameType: GameType): value is GamePlan {
  if (!isRecord(value)) return false;
  if (gameType === "CAR_RACING") {
    return Array.isArray(value.ranking) &&
      value.ranking.every((key) => typeof key === "string") &&
      Array.isArray(value.checkpoints) &&
      value.checkpoints.every((point) => typeof point === "number") &&
      isRecord(value.progress) &&
      Object.values(value.progress).every((positions) =>
        Array.isArray(positions) && positions.every((position) => Number.isFinite(position)),
      );
  }
  if (gameType === "LUCKY_WHEEL") {
    return Number.isInteger(value.segmentIndex) &&
      Number.isFinite(value.spins) &&
      Number.isFinite(value.offset) &&
      Number(value.offset) >= 0 &&
      Number(value.offset) <= 1;
  }
  return Array.isArray(value.decoys) && value.decoys.every((key) => typeof key === "string");
}

function isRound(value: unknown, gameType: GameType): value is LiveRound {
  if (!isRecord(value)) return false;
  const validPhase = ["BETTING", "RUNNING", "RESULT", "ENDED"].includes(String(value.phase));
  const validDates = ["startedAt", "betEndAt", "runEndAt", "resultEndAt"].every(
    (key) => typeof value[key] === "string" && Number.isFinite(Date.parse(value[key] as string)),
  );
  return (
    typeof value.roundId === "string" &&
    typeof value.roundNo === "number" &&
    validPhase &&
    validDates &&
    Array.isArray(value.options) &&
    value.options.every(isGameOption) &&
    typeof value.minBet === "number" &&
    typeof value.maxBet === "number" &&
    typeof value.maxBetPerRound === "number" &&
    typeof value.seedHash === "string" &&
    (value.winner === null || typeof value.winner === "string") &&
    (value.plan === null || isGamePlan(value.plan, gameType))
  );
}

function isSnapshot(value: unknown, gameType: GameType): value is LiveSnapshot {
  if (!isRecord(value) || !isRecord(value.game)) return false;
  const expectedMode = gameType === "LUCKY_WHEEL" ? "WHEEL" : "PICK";
  const game = value.game;
  const numericRules = [
    "minBet",
    "maxBet",
    "defaultBet",
    "betStep",
    "maxBetPerRound",
    "bettingSeconds",
    "runningSeconds",
    "resultSeconds",
  ];
  return (
    game.gameType === gameType &&
    game.mode === expectedMode &&
    typeof game.enabled === "boolean" &&
    numericRules.every((key) => Number.isFinite(game[key])) &&
    Array.isArray(game.options) &&
    game.options.every(isGameOption) &&
    (value.round === null || isRound(value.round, gameType)) &&
    typeof value.serverTime === "string" &&
    Number.isFinite(Date.parse(value.serverTime)) &&
    isPool(value.pool) &&
    Array.isArray(value.myBets) &&
    value.myBets.every(isMyBet) &&
    Number.isFinite(value.balance) &&
    Array.isArray(value.recentResults) &&
    value.recentResults.every(isRecentResult) &&
    Number.isFinite(value.playing) &&
    (value.settled === undefined || isSettled(value.settled)) &&
    (value.topWinners === undefined || isTopWinners(value.topWinners)) &&
    (value.lastWin === undefined || Number.isFinite(value.lastWin))
  );
}

function snapshotFromSocket(payload: unknown, gameType: GameType): LiveSnapshot | null {
  if (!isRecord(payload)) return null;
  const data = isRecord(payload.data) ? payload.data : payload;
  return isSnapshot(data, gameType) ? data : null;
}

function eventRecord(payload: unknown): Record<string, unknown> | null {
  if (!isRecord(payload)) return null;
  return isRecord(payload.data) ? payload.data : payload;
}

function roundFromEvent(payload: unknown, gameType: GameType): LiveRound | null {
  const event = eventRecord(payload);
  if (!event) return null;
  return isRound(event.round, gameType) ? event.round : isRound(event, gameType) ? event : null;
}

function isTopWinners(value: unknown): value is TopWinner[] {
  return Array.isArray(value) && value.every(
    (winner) => isRecord(winner) && typeof winner.payout === "number" &&
      (winner.user === null || (isRecord(winner.user) && typeof winner.user.name === "string")),
  );
}

function readFragmentToken() {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.hash.replace(/^#/, "")).get("token");
}

const GAME_SLUGS: Record<string, GameType> = {
  "car-racing": "CAR_RACING",
  "lucky-wheel": "LUCKY_WHEEL",
  "lucky-28": "LUCKY_28",
};

export const PublicCarRacingPage: React.FC = () => {
  const { gameSlug = "" } = useParams<{ gameSlug: string }>();
  const { accessToken: sessionToken, role } = useAuth();
  const [initialAuth] = useState(() => {
    const fragmentToken = readFragmentToken();
    const token = fragmentToken || sessionToken || authStorage.getAccessToken() || "";
    setPublicGameAccessToken(token || null);
    return { token, fromFragment: Boolean(fragmentToken) };
  });
  const accessToken = initialAuth.token;
  const gameType = GAME_SLUGS[gameSlug];
  const canBet = role !== "SUPER_ADMIN" && role !== "SUB_ADMIN" && role !== "ADMIN";
  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useGetPlayerGameStateQuery(
    { gameType: gameType ?? "" },
    { skip: !accessToken || !gameType, refetchOnReconnect: true, refetchOnFocus: true },
  );
  const [placeBetMutation] = usePlacePlayerGameBetMutation();

  useEffect(() => {
    if (initialAuth.fromFragment) {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    }
    return () => setPublicGameAccessToken(null);
  }, [initialAuth.fromFragment]);

  if (!gameType) {
    return <PublicError title="Game not available" message="This public page does not support the requested game." />;
  }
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
    const info = normalizeApiError(error);
    return <PublicError title="Unable to load game" message={info.message} />;
  }
  const snapshot = response?.data;
  if (!snapshot || !isSnapshot(snapshot, gameType)) {
    return <PublicError title="Game unavailable" message="The server returned an invalid game state." />;
  }

  const refreshSnapshot = async () => {
    const result = await refetch();
    const latest = result.data?.data;
    return latest && isSnapshot(latest, gameType) ? latest : undefined;
  };
  const placeBet = async (input: PlaceBetInput): Promise<PlaceBetOutcome> => {
    const result = await placeBetMutation({
      gameType,
      ...input,
      idempotencyKey: newIdempotencyKey(),
      source: { type: "OTHER" },
    }).unwrap();
    return { ok: true, ...result.data };
  };

  return (
    <LiveGame
      key={gameType}
      gameType={gameType}
      accessToken={accessToken}
      canBet={canBet}
      initialSnapshot={snapshot}
      refreshSnapshot={refreshSnapshot}
      placeBet={placeBet}
    />
  );
};

function LiveGame({
  gameType,
  accessToken,
  canBet,
  initialSnapshot,
  refreshSnapshot,
  placeBet,
}: {
  gameType: GameType;
  accessToken: string;
  canBet: boolean;
  initialSnapshot: LiveSnapshot;
  refreshSnapshot: () => Promise<LiveSnapshot | undefined>;
  placeBet: (input: PlaceBetInput) => Promise<PlaceBetOutcome>;
}) {
  const [state, dispatch] = useReducer(liveReducer, initialSnapshot, stateFromSnapshot);
  const [connection, setConnection] = useState<"connecting" | "connected" | "disconnected">("connecting");

  useEffect(() => {
    const socket = io(new URL(APP_CONFIG.apiUrl).origin, {
      auth: { token: accessToken },
      reconnection: true,
      reconnectionAttempts: Infinity,
      timeout: 10000,
    });

    const join = () => {
      setConnection("connected");
      socket.emit("game:join", { gameType }, (ack: unknown) => {
        const joined = snapshotFromSocket(ack, gameType);
        if (joined) dispatch({ type: "snapshot", snapshot: joined });
      });
    };
    const onDisconnect = () => setConnection("disconnected");
    const onConnectError = () => setConnection("disconnected");
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible" && socket.connected) join();
    };
    const onRoundStarted = (payload: unknown) => {
      const round = roundFromEvent(payload, gameType);
      if (round) dispatch({ type: "round.started", round });
    };
    const onRoundRunning = (payload: unknown) => {
      const round = roundFromEvent(payload, gameType);
      if (round) dispatch({ type: "round.running", round });
    };
    const onRoundResult = (payload: unknown) => {
      const round = roundFromEvent(payload, gameType);
      if (!round) return;
      const event = eventRecord(payload);
      const topWinners = event && isTopWinners(event.topWinners) ? event.topWinners : undefined;
      dispatch({ type: "round.result", round, topWinners });
    };
    const onPool = (payload: unknown) => {
      const event = eventRecord(payload);
      if (!event) return;
      const pool = isPool(event.pool) ? event.pool : undefined;
      const playing = typeof event.playing === "number" ? event.playing : undefined;
      dispatch({ type: "pool", pool, playing });
    };
    const onBetSettled = (payload: unknown) => {
      const event = eventRecord(payload);
      if (!event || typeof event.roundId !== "string" || typeof event.won !== "boolean") return;
      if (typeof event.totalBet !== "number" || typeof event.payout !== "number") return;
      if (event.balance !== undefined && event.balance !== null && typeof event.balance !== "number") return;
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

    const heartbeat = window.setInterval(() => {
      if (socket.connected) socket.emit("game:heartbeat", { gameType });
    }, 20000);
    socket.on("connect", join);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("game.round.started", onRoundStarted);
    socket.on("game.pool", onPool);
    socket.on("game.round.running", onRoundRunning);
    socket.on("game.round.result", onRoundResult);
    socket.on("game.bet.settled", onBetSettled);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearInterval(heartbeat);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (socket.connected) socket.emit("game:leave", { gameType });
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
        errorMessages: normalized.errorMessages,
      };
    }
  };

  let gameScreen: React.ReactNode;
  if (gameType === "CAR_RACING") {
    gameScreen = <CarRacingGame key={state.round?.roundId ?? "waiting"} state={state as CarRacingViewState} onPlaceBet={onPlaceBet} canBet={canBet} title="Car Racing" connectionStatus={connection} />;
  } else if (gameType === "LUCKY_WHEEL") {
    gameScreen = <LuckyWheelGame key={state.round?.roundId ?? "waiting"} state={state as LuckyWheelViewState} onPlaceBet={onPlaceBet} canBet={canBet} title="Lucky Wheel" />;
  } else {
    gameScreen = <Lucky28Game key={state.round?.roundId ?? "waiting"} state={state as Lucky28ViewState} onPlaceBet={onPlaceBet} canBet={canBet} title="Lucky 28" />;
  }

  return (
    <div
      className={`flex w-full bg-[#030611] ${
        gameType === "CAR_RACING"
          ? "min-h-[100dvh] items-center justify-center"
          : "min-h-[100dvh] items-end justify-center sm:items-center sm:px-4 sm:py-6"
      }`}
    >
      <div
        className={`relative w-full ${
          gameType === "CAR_RACING"
            ? "h-[100dvh]"
            : "h-[50dvh] max-w-md sm:h-[min(900px,calc(100dvh-3rem))]"
        }`}
      >
        {gameType !== "CAR_RACING" && (
          <div className="absolute right-3 top-3 z-20 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/35 px-2.5 py-1 text-[9px] font-semibold text-white/70">
            {connection === "connected" ? <Wifi className="h-3 w-3 text-emerald-400" /> : <WifiOff className="h-3 w-3 text-amber-300" />}
            {connection === "connected" ? "Live" : connection === "connecting" ? "Connecting" : "Reconnecting"}
          </div>
        )}
        {gameScreen}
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
