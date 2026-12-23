import { useEffect, useState } from "react";
import { Toast } from "../../shared/components/GameShell";
import { ResultCard } from "../../shared/components/ResultCard";
import { useBetting, useOnNewRound, usePhaseClock } from "../../shared/hooks";
import type { LuckyWheelViewState, PlaceBetInput, PlaceBetOutcome } from "../types";
import { DEFAULT_ERRORS, clamp, easeOutQuart, formatCoins, segmentColor, spinDelta, stopAngle } from "../utils";
import {
  DEMO_PLAYER_EVENT,
  DEMO_PLAYING_MAX,
  nextDemoPlayingCount,
  readDemoPlayerEnabled,
} from "../demoPlayer";
import { luckyWheelSound } from "../sound";
import { readSoundEnabled, SOUND_EVENT, writeSoundEnabled } from "../soundPref";
import { Wheel } from "./Wheel";
import { WheelHistory } from "./WheelHistory";
import "../lucky-wheel.css";
import "../../shared/games.css";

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
  /** false = watch only (admins): fields stay visible, PLAY does not place a bet. Default true. */
  canBet?: boolean;
}

/**
 * HugCall Lucky Wheel screen (mobile / WebView). Stake an amount; when betting closes the
 * wheel spins to the server's result and every stake is paid stake x that segment.
 * Pure UI: renders `state` and reports bets through `onPlaceBet`.
 */
export function LuckyWheelGame({ state, onPlaceBet, onClose, title, errorMessages, canBet = true }: LuckyWheelGameProps) {
  const { rules, round, myBets, balance, recentResults, playing, serverOffsetMs, settled, topWinners } = state;
  const [historyOpen, setHistoryOpen] = useState(false);
  const [amount, setAmount] = useState(rules.defaultBet);
  const [soundEnabled, setSoundEnabled] = useState(() => readSoundEnabled());
  const [demoPlayer, setDemoPlayer] = useState(() => readDemoPlayerEnabled());
  const [demoPlaying, setDemoPlaying] = useState(DEMO_PLAYING_MAX);
  const shownPlaying = demoPlayer ? demoPlaying : playing;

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

  useEffect(() => {
    luckyWheelSound.init();
    luckyWheelSound.setEnabled(readSoundEnabled());
    const syncDemo = () => setDemoPlayer(readDemoPlayerEnabled());
    const syncSound = () => {
      const enabled = readSoundEnabled();
      setSoundEnabled(enabled);
      luckyWheelSound.setEnabled(enabled);
    };
    window.addEventListener(DEMO_PLAYER_EVENT, syncDemo);
    window.addEventListener(SOUND_EVENT, syncSound);
    window.addEventListener("storage", syncDemo);
    window.addEventListener("storage", syncSound);
    return () => {
      window.removeEventListener(DEMO_PLAYER_EVENT, syncDemo);
      window.removeEventListener(SOUND_EVENT, syncSound);
      window.removeEventListener("storage", syncDemo);
      window.removeEventListener("storage", syncSound);
      luckyWheelSound.dispose();
    };
  }, []);

  useEffect(() => {
    if (!demoPlayer) return;
    let direction: 1 | -1 = -1;
    const timer = window.setInterval(() => {
      setDemoPlaying((current) => {
        const stepped = nextDemoPlayingCount(current, direction);
        direction = stepped.direction;
        return stepped.count;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [demoPlayer]);

  const phase = round?.phase;
  const plan = round?.plan ?? null;
  const t = usePhaseClock(phase === "RUNNING", round?.betEndAt, round?.runEndAt, serverOffsetMs);

  const showResult = (phase === "RESULT" || phase === "ENDED") && !!plan && !!round?.winner;

  const rotation = !plan
    ? 0
    : phase === "RUNNING"
      ? easeOutQuart(t) * spinDelta(plan, options.length, 0)
      : stopAngle(plan, options.length);

  const winnerIndex = round?.winner ? options.findIndex((o) => o.key === round.winner) : -1;
  const winnerOption = winnerIndex >= 0 ? options[winnerIndex] : null;
  const maxBet = round?.maxBet ?? rules.maxBet;
  const maxSelectable = canBet ? Math.max(minBet, betting.maxAllowed) : Math.max(minBet, maxBet);
  const shownAmount = clamp(amount, minBet, maxSelectable);

  useEffect(() => {
    if (phase === "BETTING" && betting.seconds > 0 && betting.seconds <= 5) {
      luckyWheelSound.tick(true);
    }
  }, [phase, betting.seconds]);

  useEffect(() => {
    if (phase === "RUNNING") {
      luckyWheelSound.spinStart();
      return () => luckyWheelSound.stopSpin();
    }
    if (phase === "RESULT" || phase === "ENDED") luckyWheelSound.result();
    return undefined;
  }, [phase, round?.roundId]);

  const toggleSound = () => {
    const next = !soundEnabled;
    writeSoundEnabled(next);
    setSoundEnabled(next);
    luckyWheelSound.setEnabled(next);
    luckyWheelSound.init();
    if (next) {
      luckyWheelSound.click();
      if (phase === "RUNNING") luckyWheelSound.startSpin();
    }
  };

  const placeBet = () => {
    if (!round) return;
    luckyWheelSound.click();
    if (!canBet) {
      betting.toast.show("Admin accounts can watch, but cannot place bets.");
      return;
    }
    luckyWheelSound.betPlaced();
    betting.submit({ roundId: round.roundId, amount: shownAmount }, shownAmount);
  };

  const hub =
    phase === "BETTING" ? (
      betting.seconds > 0 ? (
        <span key={betting.seconds} className="lucky-wheel-hub-count">
          {betting.seconds}
        </span>
      ) : (
        <span className="lucky-wheel-hub-go">GO</span>
      )
    ) : phase === "RUNNING" ? (
      <span className="lucky-wheel-hub-go">GO</span>
    ) : winnerOption ? (
      <span className="text-sm font-black text-[#FFD54F]">{winnerOption.multiplier}×</span>
    ) : null;

  return (
    <div
      className={`lucky-wheel-shell hg-no-select${phase ? ` is-${phase.toLowerCase()}` : ""}`}
      data-sound-enabled={soundEnabled ? "1" : "0"}
      data-sound-gain={String(luckyWheelSound.masterGain())}
    >
      <header className="lucky-wheel-header">
        <div>
          <h1 className="lucky-wheel-title">{title ?? "Lucky Wheel"}</h1>
        </div>
        <div className="lucky-wheel-header-actions">
          <div className="lucky-wheel-pill">
            <svg className="lucky-wheel-people" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="10" cy="7" r="4" />
              <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span>{formatCoins(shownPlaying)} playing</span>
          </div>
          <button
            type="button"
            className="lucky-wheel-icon-btn"
            aria-label={soundEnabled ? "Sound on" : "Sound off"}
            aria-pressed={soundEnabled}
            title={soundEnabled ? "Sound on" : "Sound off"}
            onClick={toggleSound}
          >
            {soundEnabled ? (
              <svg className="lucky-wheel-sound-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 10v4h3l4 3V7L7 10H4z" />
                <path d="M16 9.5a4 4 0 0 1 0 5" />
                <path d="M18.5 7a7 7 0 0 1 0 10" />
              </svg>
            ) : (
              <svg className="lucky-wheel-sound-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 10v4h3l4 3V7L7 10H4z" />
                <path d="M16 10l5 5M21 10l-5 5" />
              </svg>
            )}
          </button>
          <button
            type="button"
            className="lucky-wheel-icon-btn"
            aria-label="Last results"
            onClick={() => {
              luckyWheelSound.click();
              setHistoryOpen(true);
            }}
          >
            <svg className="lucky-wheel-menu-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 7h14M5 12h14M5 17h14" />
            </svg>
          </button>
          {onClose ? (
            <button type="button" className="lucky-wheel-icon-btn" aria-label="Close" onClick={onClose}>
              ×
            </button>
          ) : null}
        </div>
      </header>

      {!rules.enabled && !round ? (
        <div className="lucky-wheel-empty">Game is not available right now</div>
      ) : !round ? (
        <div className="lucky-wheel-empty">Next round is starting…</div>
      ) : (
        <div className="lucky-wheel-stage">
          <Wheel
            className="lucky-wheel-wheel"
            options={options}
            rotation={rotation}
            winner={showResult ? round.winner : null}
            spinning={phase === "RUNNING"}
            hub={hub}
          />

          {showResult && winnerOption ? (
            <div className="lucky-wheel-result">
              <ResultCard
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
        </div>
      )}

      <footer className="lucky-wheel-footer">
        <div className="lucky-wheel-wallet">
          <span>
            LAST WIN <i>💎</i> <strong className="is-win">{formatCoins(state.lastWin ?? 0)}</strong>
          </span>
          <span>
            MY BALANCE <i>💎</i> <strong>{formatCoins(balance)}</strong>
          </span>
        </div>

        <div className="lucky-wheel-bet-row">
          <div className="lucky-wheel-stepper">
            <button
              type="button"
              aria-label="Decrease bet"
              disabled={shownAmount <= minBet || betting.submitting}
              onClick={() => {
                luckyWheelSound.click();
                setAmount(Math.max(minBet, shownAmount - rules.betStep));
              }}
            >
              −
            </button>
            <span className="lucky-wheel-amount">
              <i>💎</i> {formatCoins(shownAmount)}
            </span>
            <button
              type="button"
              aria-label="Increase bet"
              disabled={shownAmount + rules.betStep > maxSelectable || betting.submitting}
              onClick={() => {
                luckyWheelSound.click();
                setAmount(Math.min(maxSelectable, shownAmount + rules.betStep));
              }}
            >
              +
            </button>
          </div>
          <button
            type="button"
            className="lucky-wheel-play"
            disabled={!betting.bettingOpen || betting.submitting || (canBet && betting.maxAllowed < minBet)}
            onClick={placeBet}
          >
            {betting.submitting ? "…" : "PLAY"}
          </button>
        </div>
        {phase === "BETTING" && canBet && betting.limitHint ? (
          <p className="lucky-wheel-status">{betting.limitHint}</p>
        ) : null}
      </footer>

      <Toast message={betting.toast.message} />

      {historyOpen ? (
        <div className="lucky-wheel-modal" onClick={() => setHistoryOpen(false)}>
          <div className="lucky-wheel-modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="lucky-wheel-modal-head">
              <h2>Last results</h2>
              <button type="button" aria-label="Close last results" onClick={() => setHistoryOpen(false)}>
                ×
              </button>
            </div>
            <WheelHistory results={recentResults} options={options} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
