import { useEffect, useMemo, useRef, useState } from "react";
import "../car-racing.css";
import { useRaceClock, useServerNow, useToast } from "../hooks";
import type { CarRacingViewState, PlaceBetInput, PlaceBetOutcome } from "../types";
import { clamp, formatCoins } from "../utils";
import { BetControls } from "./BetControls";
import { Countdown } from "./Countdown";
import { GameFooter } from "./GameFooter";
import { GameHeader } from "./GameHeader";
import { RaceTrack } from "./RaceTrack";
import { RecentResults } from "./RecentResults";
import { ResultOverlay } from "./ResultOverlay";
import { RulesModal } from "./RulesModal";
import { VehicleGrid } from "./VehicleGrid";
import { useCarRacingSound } from "../useCarRacingSound";

export interface CarRacingGameProps {
  state: CarRacingViewState;
  /**
   * Called on Play Now. The host sends it to the server (with a fresh idempotency key per tap,
   * reused on retries) and resolves with the outcome. The component never moves money itself.
   */
  onPlaceBet: (input: PlaceBetInput) => Promise<PlaceBetOutcome>;
  onClose?: () => void;
  onTopUp?: () => void;
  title?: string;
  /** Override error texts by backend errorType. */
  errorMessages?: Partial<Record<string, string>>;
  canBet?: boolean;
  connectionStatus?: "connecting" | "connected" | "disconnected";
}

const DEFAULT_ERRORS: Record<string, string> = {
  INSUFFICIENT_BALANCE: "Insufficient Balance",
  BET_TOO_SMALL: "Bet is below the minimum",
  BET_TOO_LARGE: "Bet is above the maximum",
  ROUND_LIMIT_REACHED: "Round limit reached",
  BETTING_CLOSED: "Betting closed",
  ROUND_NOT_CURRENT: "Round changed, please try again",
  GAME_DISABLED: "Game is not available right now",
  GAME_BLOCKED: "You can't play games",
  NETWORK: "Network problem, please try again",
};

/**
 * HugCall Car Racing game screen (mobile / WebView). Pure UI: renders `state` and reports
 * bets through `onPlaceBet`. Phases follow `state.round.phase`; countdowns use server time.
 */
export function CarRacingGame({
  state,
  onPlaceBet,
  onClose,
  onTopUp,
  title,
  errorMessages,
  canBet = true,
  connectionStatus = "connected",
}: CarRacingGameProps) {
  const { rules, round, pool, myBets, balance, recentResults, playing, serverOffsetMs, settled } = state;
  const now = useServerNow(serverOffsetMs);
  const toast = useToast();
  const [rulesOpen, setRulesOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [amount, setAmount] = useState(rules.defaultBet);
  const [submitting, setSubmitting] = useState(false);

  const options = round?.options ?? rules.options;
  const minBet = round?.minBet ?? rules.minBet;
  const maxBet = round?.maxBet ?? rules.maxBet;
  const roundCap = round?.maxBetPerRound ?? rules.maxBetPerRound;
  const myRoundTotal = myBets.reduce((sum, b) => sum + b.amount, 0);
  const maxAllowed = Math.max(0, Math.min(maxBet, balance, roundCap - myRoundTotal));

  const phase = round?.phase;
  const betEnd = round ? new Date(round.betEndAt).getTime() : 0;
  const bettingOpen = phase === "BETTING" && now < betEnd;
  const seconds = round ? Math.max(0, Math.ceil((betEnd - now) / 1000)) : 0;

  const raceT = useRaceClock(phase === "RUNNING", round?.betEndAt, round?.runEndAt, serverOffsetMs);
  const raceSound = useCarRacingSound();
  const { playTick, playWin, playLose, playRaceStart, startVehicleMix, updateVehicleMix, stopVehicleMix } =
    raceSound;
  const winnerOption = round?.winner ? options.find((option) => option.key === round.winner) ?? null : null;
  const myOptions = useMemo(() => [...new Set(myBets.map((b) => b.option))], [myBets]);
  const engineVehicleKeys = useMemo(() => options.map((option) => option.key).join("|"), [options]);
  const showTrack = phase === "RUNNING" || phase === "RESULT" || phase === "ENDED";
  const showResult = (phase === "RESULT" || phase === "ENDED") && !!winnerOption;
  const previousCountdownSeconds = useRef<number | null>(null);
  const previousSettlementRoundId = useRef<string | null | undefined>(undefined);
  const settledRoundId = settled?.roundId;
  const settledWon = settled?.won;

  useEffect(() => {
    if (phase === "RUNNING") playRaceStart();
  }, [phase, playRaceStart, round?.roundId]);

  useEffect(() => {
    if (phase !== "RUNNING" || raceSound.muted) {
      stopVehicleMix();
      return;
    }

    startVehicleMix(engineVehicleKeys.split("|").filter(Boolean));
    return stopVehicleMix;
  }, [engineVehicleKeys, phase, raceSound.muted, startVehicleMix, stopVehicleMix]);

  useEffect(() => {
    if (phase === "RUNNING") updateVehicleMix(raceT);
  }, [phase, raceT, updateVehicleMix]);

  useEffect(() => {
    if (phase !== "BETTING" || seconds <= 0) {
      previousCountdownSeconds.current = null;
      return;
    }

    const previous = previousCountdownSeconds.current;
    if (previous !== null && seconds < previous) {
      playTick(seconds);
    }
    previousCountdownSeconds.current = seconds;
  }, [phase, playTick, seconds]);

  useEffect(() => {
    const previous = previousSettlementRoundId.current;
    if (settledRoundId && previous !== undefined && settledRoundId !== previous) {
      if (settledWon) playWin();
      else playLose();
    }
    previousSettlementRoundId.current = settledRoundId ?? null;
  }, [playLose, playWin, settledRoundId, settledWon]);

  const errorText = (type: string, fallback: string) => errorMessages?.[type] ?? DEFAULT_ERRORS[type] ?? fallback;

  const hint = !round
    ? null
    : !bettingOpen
      ? null
      : !selected
        ? "Pick a vehicle"
        : maxAllowed < minBet
          ? balance < minBet
            ? "Insufficient Balance"
            : "Round limit reached"
          : `Win ${formatCoins(Math.floor(amount * (options.find((o) => o.key === selected)?.multiplier ?? 0)))} if ${options.find((o) => o.key === selected)?.name} wins`;

  const placeBet = async () => {
    if (!round || !selected || submitting) return;
    if (amount > balance) return toast.show(errorText("INSUFFICIENT_BALANCE", "Insufficient Balance"));
    raceSound.unlock();
    setSubmitting(true);
    try {
      const outcome = await onPlaceBet({ roundId: round.roundId, option: selected, amount });
      if (!outcome.ok) toast.show(errorText(outcome.errorType, outcome.message));
      else raceSound.playBet();
    } catch {
      toast.show(errorText("NETWORK", "Network problem, please try again"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onPointerDownCapture={raceSound.unlock}
      className="cr-game-shell cr-no-select relative mx-auto flex h-full min-h-0 w-full flex-col overflow-hidden text-white"
    >
      <GameHeader
        title={title}
        playing={playing}
        roundNo={round?.roundNo}
        connectionStatus={connectionStatus}
        soundMuted={raceSound.muted}
        soundBlocked={raceSound.blocked}
        soundUnavailable={!raceSound.supported || raceSound.unavailable}
        onRules={() => setRulesOpen(true)}
        onToggleSound={raceSound.toggleMuted}
        onClose={onClose}
      />

      <RecentResults results={recentResults} options={options} />

      {!rules.enabled && !round ? (
        <Empty text="Game is not available right now" />
      ) : !round ? (
        <Empty text="Next round is starting…" />
      ) : (
        <main className="cr-stage-scroll relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto">
          {showTrack ? (
            <div className="relative flex min-h-full flex-1 flex-col justify-center py-3">
              <div className="mx-auto w-full max-w-5xl px-3 sm:px-5">
                <div className="mb-1.5 flex items-center justify-between gap-2 px-1">
                  <span className="inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.18em] text-cyan-100/85">
                    <span className={`h-1.5 w-1.5 rounded-full ${showResult ? "bg-emerald-300" : "animate-pulse bg-rose-400"}`} />
                    {showResult ? "Race complete" : "Live race"}
                  </span>
                  <span className="cr-display-font text-[9px] font-bold tabular-nums tracking-[0.12em] text-white/50">
                    {showResult ? "FINISH" : `${Math.round(clamp(raceT, 0, 1) * 100)}% COMPLETE`}
                  </span>
                </div>
                <RaceTrack
                  options={options}
                  plan={round.plan}
                  t={raceT}
                  winner={showResult ? round.winner : null}
                  myOptions={myOptions}
                  selectedOption={selected}
                  startAt={round.betEndAt}
                  endAt={round.runEndAt}
                  serverOffsetMs={serverOffsetMs}
                />
              </div>
              {showResult && winnerOption ? (
                <ResultOverlay winner={winnerOption} settled={settled} didBet={myBets.length > 0} />
              ) : null}
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col justify-center gap-3 py-3">
              <Countdown seconds={seconds} />
              <VehicleGrid
                options={options}
                selected={selected}
                onSelect={setSelected}
                pool={pool}
                myBets={myBets}
                disabled={!bettingOpen || submitting}
              />
            </div>
          )}
        </main>
      )}

      <div className="relative z-10 mt-auto shrink-0 border-t border-white/[0.08] bg-[#090d1d]/80 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
        <GameFooter lastWin={state.lastWin} balance={balance} onTopUp={onTopUp} />
        {round && canBet ? (
          <BetControls
            amount={clamp(amount, minBet, Math.max(minBet, maxAllowed))}
            step={rules.betStep}
            min={minBet}
            max={maxAllowed}
            onChange={setAmount}
            onBet={placeBet}
            canBet={bettingOpen && !!selected && maxAllowed >= minBet}
            submitting={submitting}
            submitLabel={myBets.length > 0 ? "Add Bet" : "Play Now"}
            hint={hint}
            controlsDisabled={!bettingOpen}
          />
        ) : round ? (
          <p className="mx-3 mb-[max(10px,env(safe-area-inset-bottom))] mt-2 rounded-xl border border-white/[0.08] bg-[#2c0c62]/70 px-3 py-3 text-center text-[11px] font-medium text-white/60">
            Watching only — admins can’t place bets.
          </p>
        ) : null}
      </div>

      {toast.message ? (
        <div className="pointer-events-none absolute inset-x-0 top-1/3 z-40 flex justify-center">
          <div className="rounded-full bg-black/80 px-4 py-2 text-sm font-semibold text-white shadow-lg animate-[cr-pop_0.25s_ease-out]">
            {toast.message}
          </div>
        </div>
      ) : null}

      <RulesModal open={rulesOpen} rules={rules} onClose={() => setRulesOpen(false)} />
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="grid flex-1 place-items-center px-6 text-center text-sm text-white/60">{text}</div>;
}
