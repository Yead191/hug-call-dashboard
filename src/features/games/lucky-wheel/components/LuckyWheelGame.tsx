import { useMemo, useState } from "react";
import { BetControls } from "../../shared/components/BetControls";
import { GameFooter } from "../../shared/components/GameFooter";
import { GameHeader } from "../../shared/components/GameHeader";
import { EmptyState, GameShell, Toast } from "../../shared/components/GameShell";
import { ResultCard } from "../../shared/components/ResultCard";
import { RulesSheet } from "../../shared/components/RulesSheet";
import { useBetting, useOnNewRound, usePhaseClock } from "../../shared/hooks";
import type { LuckyWheelViewState, PlaceBetInput, PlaceBetOutcome } from "../types";
import { WHEEL_STAKE_OPTION } from "../types";
import { DEFAULT_ERRORS, clamp, easeOutQuart, formatCoins, formatCompact, segmentColor, spinDelta, stopAngle } from "../utils";
import { Wheel } from "./Wheel";
import { WheelHistory } from "./WheelHistory";

export interface LuckyWheelGameProps {
  state: LuckyWheelViewState;
  /**
   * Called on Play Now with `{ roundId, amount }` (no option: the wheel decides the
   * multiplier for everyone). The host sends it to the server and resolves with the outcome.
   */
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
 * HugCall Lucky Wheel screen (mobile / WebView). Stake an amount; when betting closes the
 * wheel spins to the server's result and every stake is paid stake x that segment.
 * Pure UI: renders `state` and reports bets through `onPlaceBet`.
 */
export function LuckyWheelGame({ state, onPlaceBet, onClose, onTopUp, title, errorMessages, canBet = true }: LuckyWheelGameProps) {
  const { rules, round, pool, myBets, balance, recentResults, playing, serverOffsetMs, settled, topWinners } = state;
  const [rulesOpen, setRulesOpen] = useState(false);
  const [amount, setAmount] = useState(rules.defaultBet);

  const options = round?.options ?? rules.options;
  const minBet = round?.minBet ?? rules.minBet;
  const myStake = myBets.reduce((sum, b) => sum + b.amount, 0);
  const errorText = (type: string, fallback: string) => errorMessages?.[type] ?? DEFAULT_ERRORS[type] ?? fallback;

  const betting = useBetting<PlaceBetInput>({
    roundEndIso: round?.betEndAt,
    phase: round?.phase,
    offsetMs: serverOffsetMs,
    balance,
    minBet,
    maxBet: round?.maxBet ?? rules.maxBet,
    roundCap: round?.maxBetPerRound ?? rules.maxBetPerRound,
    myRoundTotal: myStake,
    errorText,
    send: onPlaceBet,
  });
  useOnNewRound(round?.roundId, () => setAmount(rules.defaultBet));

  const phase = round?.phase;
  const plan = round?.plan ?? null;
  const t = usePhaseClock(phase === "RUNNING", round?.betEndAt, round?.runEndAt, serverOffsetMs);

  const showResult = (phase === "RESULT" || phase === "ENDED") && !!plan && !!round?.winner;

  const rotation = !plan
    ? 0
    : phase === "RUNNING"
      ? easeOutQuart(t) * spinDelta(plan, options.length, 0)
      : stopAngle(plan, options.length);

  const topMultiplier = useMemo(() => Math.max(0, ...options.map((o) => o.multiplier)), [options]);
  const winnerIndex = round?.winner ? options.findIndex((o) => o.key === round.winner) : -1;
  const winnerOption = winnerIndex >= 0 ? options[winnerIndex] : null;
  const stakePool = pool[WHEEL_STAKE_OPTION] ?? { amount: 0, players: 0 };

  const hint = !round || !betting.bettingOpen
    ? null
    : betting.limitHint ?? `Win up to ${formatCoins(Math.floor(amount * topMultiplier))} (${topMultiplier}×)`;

  const hub =
    phase === "BETTING" ? (
      betting.seconds > 0 ? (
        <div className="text-center leading-none">
          <span key={betting.seconds} className="block text-3xl font-black tabular-nums animate-[hg-tick_0.35s_ease-out]">
            {betting.seconds}
          </span>
          <span className="text-[8px] uppercase tracking-widest text-white/60">Bet</span>
        </div>
      ) : (
        <span className="text-[10px] font-bold text-white/70">Closing…</span>
      )
    ) : phase === "RUNNING" ? (
      <span className="text-sm font-black text-[#FFD54F]">GO!</span>
    ) : winnerOption ? (
      <span className="text-lg font-black text-[#FFD54F]">{winnerOption.multiplier}×</span>
    ) : null;

  return (
    <GameShell>
      <GameHeader title={title ?? "Lucky Wheel"} playing={playing} roundNo={round?.roundNo} onRules={() => setRulesOpen(true)} onClose={onClose} />
      <WheelHistory results={recentResults} options={options} />

      {!rules.enabled && !round ? (
        <EmptyState text="Game is not available right now" />
      ) : !round ? (
        <EmptyState text="Next round is starting…" />
      ) : (
        <div className="relative mt-3 flex flex-col gap-3">
          <Wheel options={options} rotation={rotation} winner={showResult ? round.winner : null} spinning={phase === "RUNNING"} hub={hub} />

          {showResult && winnerOption ? (
            <div className="pointer-events-none absolute inset-x-6 top-10 z-20 flex justify-center">
              <ResultCard
                className="pointer-events-auto"
                settled={settled}
                didBet={myBets.length > 0}
                topWinners={topWinners}
                winner={
                  <span
                    className="rounded-full px-3 py-1 text-xl font-extrabold text-white"
                    style={{ backgroundColor: segmentColor(winnerIndex, winnerOption.color) }}
                  >
                    {winnerOption.name}
                  </span>
                }
              />
            </div>
          ) : null}

          {phase === "BETTING" ? (
            <>
              <div className="mx-4 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl bg-white/[0.07] px-3 py-1.5">
                  <p className="text-[10px] uppercase tracking-widest text-white/40">My stake</p>
                  <p className="text-sm font-extrabold tabular-nums text-emerald-300">{formatCoins(myStake)} ◆</p>
                </div>
                <div className="rounded-xl bg-white/[0.07] px-3 py-1.5">
                  <p className="text-[10px] uppercase tracking-widest text-white/40">All stakes</p>
                  <p className="text-sm font-extrabold tabular-nums">
                    {formatCompact(stakePool.amount)} <span className="text-[10px] font-normal text-white/50">· {stakePool.players} players</span>
                  </p>
                </div>
              </div>
              {canBet ? (
              <BetControls
                amount={clamp(amount, minBet, Math.max(minBet, betting.maxAllowed))}
                step={rules.betStep}
                min={minBet}
                max={betting.maxAllowed}
                onChange={setAmount}
                onBet={() => round && betting.submit({ roundId: round.roundId, amount }, amount)}
                canBet={betting.bettingOpen && betting.maxAllowed >= minBet}
                submitting={betting.submitting}
                hint={hint}
              />
              ) : (
                <p className="mx-4 rounded-xl bg-white/[0.07] px-3 py-2 text-center text-xs text-white/60">Watching only — admins can't place bets.</p>
              )}
            </>
          ) : phase === "RUNNING" ? (
            <p className="text-center text-sm font-semibold text-white/60">
              {myStake > 0 ? `Your stake: ${formatCoins(myStake)} ◆ — good luck!` : "Spinning…"}
            </p>
          ) : null}
        </div>
      )}

      <GameFooter lastWin={state.lastWin} balance={balance} onTopUp={onTopUp} />
      <Toast message={betting.toast.message} />

      <RulesSheet
        open={rulesOpen}
        rules={rules}
        onClose={() => setRulesOpen(false)}
        optionLabel="Segment"
        renderIcon={(o) => (
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: segmentColor(options.findIndex((x) => x.key === o.key), o.color) }} />
        )}
        steps={[
          "Choose your amount and tap Play Now before the countdown ends. You can bet more than once.",
          `When betting closes the wheel spins (about ${rules.runningSeconds}s).`,
          "The segment under the pointer decides everyone's result: you get your stake × its multiplier. Try Again (0×) loses the stake.",
          "Winnings are added to your balance automatically.",
        ]}
        note={`On average the wheel returns ${Math.round(rules.options.reduce((s, o) => s + o.multiplier * o.probability, 0) * 100) / 100}% of the stakes.`}
      />
    </GameShell>
  );
}
