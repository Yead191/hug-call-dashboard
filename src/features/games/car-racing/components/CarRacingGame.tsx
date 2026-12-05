import { useMemo, useState } from "react";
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

export interface CarRacingGameProps {
  state: CarRacingViewState;
  /**
   * Called on Bet Now. The host sends it to the server (with a fresh idempotency key per tap,
   * reused on retries) and resolves with the outcome. The component never moves money itself.
   */
  onPlaceBet: (input: PlaceBetInput) => Promise<PlaceBetOutcome>;
  onClose?: () => void;
  onTopUp?: () => void;
  title?: string;
  /** Override error texts by backend errorType. */
  errorMessages?: Partial<Record<string, string>>;
  canBet?: boolean;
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
export function CarRacingGame({ state, onPlaceBet, onClose, onTopUp, title, errorMessages, canBet = true }: CarRacingGameProps) {
  const { rules, round, pool, myBets, balance, recentResults, playing, serverOffsetMs, settled, topWinners } = state;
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
  const winnerOption = round?.winner ? options.find((option) => option.key === round.winner) ?? null : null;
  const myOptions = useMemo(() => [...new Set(myBets.map((b) => b.option))], [myBets]);
  const showTrack = phase === "RUNNING" || phase === "RESULT" || phase === "ENDED";
  const showResult = (phase === "RESULT" || phase === "ENDED") && !!winnerOption;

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
    setSubmitting(true);
    try {
      const outcome = await onPlaceBet({ roundId: round.roundId, option: selected, amount });
      if (!outcome.ok) toast.show(errorText(outcome.errorType, outcome.message));
    } catch {
      toast.show(errorText("NETWORK", "Network problem, please try again"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cr-no-select relative mx-auto flex h-full min-h-[640px] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-gradient-to-b from-[#1d0c47] via-[#240f58] to-[#1a0a40] text-white">
      <GameHeader title={title} playing={playing} roundNo={round?.roundNo} onRules={() => setRulesOpen(true)} onClose={onClose} />

      <RecentResults results={recentResults} options={options} />

      {!rules.enabled && !round ? (
        <Empty text="Game is not available right now" />
      ) : !round ? (
        <Empty text="Next round is starting…" />
      ) : (
        <div className="relative mt-2 flex flex-col gap-3">
          {showTrack ? (
            <>
              <p className="text-center text-[11px] font-semibold uppercase tracking-[0.25em] text-white/50">
                {phase === "RUNNING" ? "Racing" : "Result"}
              </p>
              <RaceTrack options={options} plan={round.plan} t={raceT} winner={showResult ? round.winner : null} myOptions={myOptions} />
              {showResult && winnerOption ? (
                <ResultOverlay winner={winnerOption} settled={settled} didBet={myBets.length > 0} topWinners={topWinners} />
              ) : null}
            </>
          ) : (
            <>
              <Countdown seconds={seconds} />
              <VehicleGrid
                options={options}
                selected={selected}
                onSelect={setSelected}
                pool={pool}
                myBets={myBets}
                disabled={!bettingOpen || submitting}
              />
              {canBet ? <BetControls
                amount={clamp(amount, minBet, Math.max(minBet, maxAllowed))}
                step={rules.betStep}
                min={minBet}
                max={maxAllowed}
                onChange={setAmount}
                onBet={placeBet}
                canBet={bettingOpen && !!selected && maxAllowed >= minBet}
                submitting={submitting}
                hint={hint}
              /> : (
                <p className="mx-4 rounded-xl bg-white/[0.07] px-3 py-2 text-center text-xs text-white/60">
                  Watching only — admins can’t place bets.
                </p>
              )}
            </>
          )}
        </div>
      )}

      <GameFooter lastWin={state.lastWin} balance={balance} onTopUp={onTopUp} />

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
