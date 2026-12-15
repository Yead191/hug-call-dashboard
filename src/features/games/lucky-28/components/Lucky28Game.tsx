import { useMemo, useState } from "react";
import { BetControls } from "../../shared/components/BetControls";
import { Countdown } from "../../shared/components/Countdown";
import { GameFooter } from "../../shared/components/GameFooter";
import { GameHeader } from "../../shared/components/GameHeader";
import { EmptyState, GameShell, Toast } from "../../shared/components/GameShell";
import { ResultCard } from "../../shared/components/ResultCard";
import { RulesSheet } from "../../shared/components/RulesSheet";
import { useBetting, useOnNewRound, usePhaseClock } from "../../shared/hooks";
import type { Lucky28ViewState, PlaceBetInput, PlaceBetOutcome } from "../types";
import { DEFAULT_ERRORS, clamp, formatCoins, numberOf } from "../utils";
import { DrawMachine } from "./DrawMachine";
import { NumberBall } from "./NumberBall";
import { NumberGrid } from "./NumberGrid";

export interface Lucky28GameProps {
  state: Lucky28ViewState;
  /** Called on Play Now with `{ roundId, option: "N7", amount }`. */
  onPlaceBet: (input: PlaceBetInput) => Promise<PlaceBetOutcome>;
  onClose?: () => void;
  onTopUp?: () => void;
  title?: string;
  /** Override error texts by backend errorType. */
  errorMessages?: Partial<Record<string, string>>;
  /** false = watch only (admins): the bet controls are hidden. Default true. */
  canBet?: boolean;
}

/**
 * HugCall Lucky 28 screen (mobile / WebView). Pick a number from 1 to 28; one number is
 * drawn; bets on it pay bet x multiplier. Pure UI: renders `state`, reports bets.
 */
export function Lucky28Game({ state, onPlaceBet, onClose, onTopUp, title, errorMessages, canBet = true }: Lucky28GameProps) {
  const { rules, round, pool, myBets, balance, recentResults, playing, serverOffsetMs, settled, topWinners } = state;
  const [rulesOpen, setRulesOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [amount, setAmount] = useState(rules.defaultBet);

  const options = round?.options ?? rules.options;
  const minBet = round?.minBet ?? rules.minBet;
  const myRoundTotal = myBets.reduce((sum, b) => sum + b.amount, 0);
  const errorText = (type: string, fallback: string) => errorMessages?.[type] ?? DEFAULT_ERRORS[type] ?? fallback;

  const betting = useBetting<PlaceBetInput>({
    roundEndIso: round?.betEndAt,
    phase: round?.phase,
    offsetMs: serverOffsetMs,
    balance,
    minBet,
    maxBet: round?.maxBet ?? rules.maxBet,
    roundCap: round?.maxBetPerRound ?? rules.maxBetPerRound,
    myRoundTotal,
    errorText,
    send: onPlaceBet,
  });
  useOnNewRound(round?.roundId, () => {
    setSelected(null);
    setAmount(rules.defaultBet);
  });

  const phase = round?.phase;
  const t = usePhaseClock(phase === "RUNNING", round?.betEndAt, round?.runEndAt, serverOffsetMs);
  const myOptions = useMemo(() => [...new Set(myBets.map((b) => b.option))], [myBets]);
  const winnerOption = round?.winner ? options.find((o) => o.key === round.winner) ?? null : null;
  const showResult = (phase === "RESULT" || phase === "ENDED") && !!winnerOption;
  const selectedOption = options.find((o) => o.key === selected);
  const uniform = rules.options.every(
    (o) => o.multiplier === rules.options[0]?.multiplier && o.probability === rules.options[0]?.probability,
  );

  const hint = !round || !betting.bettingOpen
    ? null
    : !selectedOption
      ? "Pick a number"
      : betting.limitHint ?? `Win ${formatCoins(Math.floor(amount * selectedOption.multiplier))} if ${selectedOption.name} is drawn`;

  return (
    <GameShell>
      <GameHeader title={title ?? "Lucky 28"} playing={playing} roundNo={round?.roundNo} onRules={() => setRulesOpen(true)} onClose={onClose} />

      {recentResults.length ? (
        <div className="flex items-center gap-2 px-4">
          <span className="shrink-0 text-[10px] uppercase tracking-widest text-white/40">Last</span>
          <div className="flex gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none]">
            {recentResults.map((r) =>
              r.winner ? <NumberBall key={r.roundId} n={numberOf(r.winner)} size="sm" /> : null,
            )}
          </div>
        </div>
      ) : null}

      {!rules.enabled && !round ? (
        <EmptyState text="Game is not available right now" />
      ) : !round ? (
        <EmptyState text="Next round is starting…" />
      ) : (
        <div className="relative mt-2 flex flex-col gap-3">
          {phase === "RUNNING" && round.plan && round.winner ? (
            <>
              <p className="text-center text-[11px] font-semibold uppercase tracking-[0.25em] text-white/50">Drawing</p>
              <DrawMachine options={options} plan={round.plan} winner={round.winner} t={t} myOptions={myOptions} />
            </>
          ) : (
            <>
              {phase === "BETTING" ? (
                <Countdown seconds={betting.seconds} />
              ) : (
                <p className="text-center text-[11px] font-semibold uppercase tracking-[0.25em] text-white/50">Result</p>
              )}
              <NumberGrid
                options={options}
                selected={selected}
                onSelect={setSelected}
                pool={pool}
                myBets={myBets}
                disabled={!betting.bettingOpen || betting.submitting}
                winner={showResult ? round.winner : null}
              />
              {phase === "BETTING" ? (
                canBet ? (
                <BetControls
                  amount={clamp(amount, minBet, Math.max(minBet, betting.maxAllowed))}
                  step={rules.betStep}
                  min={minBet}
                  max={betting.maxAllowed}
                  onChange={setAmount}
                  onBet={() => round && selected && betting.submit({ roundId: round.roundId, option: selected, amount }, amount)}
                  canBet={betting.bettingOpen && !!selected && betting.maxAllowed >= minBet}
                  submitting={betting.submitting}
                  hint={hint}
                />
                ) : (
                  <p className="mx-4 rounded-xl bg-white/[0.07] px-3 py-2 text-center text-xs text-white/60">Watching only — admins can't place bets.</p>
                )
              ) : null}
            </>
          )}

          {showResult && winnerOption ? (
            <div className="pointer-events-none absolute inset-x-6 top-16 z-20 flex justify-center">
              <ResultCard
                className="pointer-events-auto"
                settled={settled}
                didBet={myBets.length > 0}
                topWinners={topWinners}
                winner={
                  <>
                    <NumberBall n={numberOf(winnerOption.key, winnerOption.name)} size="md" glow />
                    <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-extrabold text-[#2a1600]">{winnerOption.multiplier}×</span>
                  </>
                }
              />
            </div>
          ) : null}
        </div>
      )}

      <GameFooter lastWin={state.lastWin} balance={balance} onTopUp={onTopUp} />
      <Toast message={betting.toast.message} />

      <RulesSheet
        open={rulesOpen}
        rules={rules}
        onClose={() => setRulesOpen(false)}
        optionLabel="Number"
        compact={uniform}
        note={uniform && rules.options[0] ? `Every number has a ${rules.options[0].probability}% chance and pays ${rules.options[0].multiplier}×.` : null}
        steps={[
          "Pick a number from 1 to 28 and choose your amount.",
          `Tap Play Now before the ${rules.bettingSeconds}s countdown ends. You can bet on several numbers, and more than once.`,
          "When betting closes, one number is drawn. Bets on it get bet × multiplier.",
          "Winnings are added to your balance automatically.",
        ]}
      />
    </GameShell>
  );
}
