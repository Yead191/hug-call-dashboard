import { useEffect, useRef, useState } from "react";
import { serverNow } from "./utils";

/** Server-time "now" that re-renders every `intervalMs`. */
export function useServerNow(offsetMs: number, intervalMs = 200) {
  const [now, setNow] = useState(() => serverNow(offsetMs));
  useEffect(() => {
    const id = window.setInterval(() => setNow(serverNow(offsetMs)), intervalMs);
    return () => window.clearInterval(id);
  }, [offsetMs, intervalMs]);
  return now;
}

/**
 * Animation clock 0-1 between `startIso` and `endIso` (server time), updated every frame.
 * Used for the race, the wheel spin and the ball draw. Joining mid-way starts at the right point.
 */
export function usePhaseClock(active: boolean, startIso: string | undefined, endIso: string | undefined, offsetMs: number) {
  const [t, setT] = useState(0);
  const frame = useRef<number>(0);
  useEffect(() => {
    if (!active || !startIso || !endIso) {
      return;
    }
    const start = new Date(startIso).getTime();
    const end = new Date(endIso).getTime();
    const span = Math.max(1, end - start);
    const step = () => {
      const value = Math.min(1, Math.max(0, (serverNow(offsetMs) - start) / span));
      setT(value);
      if (value < 1) frame.current = window.requestAnimationFrame(step);
    };
    frame.current = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame.current);
  }, [active, startIso, endIso, offsetMs]);
  return t;
}

/** Old name, kept for Car Racing. */
export const useRaceClock = usePhaseClock;

/** Auto-hiding message. */
export function useToast(timeoutMs = 2500) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<number>(0);
  const show = (text: string) => {
    window.clearTimeout(timer.current);
    setMessage(text);
    timer.current = window.setTimeout(() => setMessage(null), timeoutMs);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return { message, show };
}

/** Runs `onNewRound` once each time a different roundId arrives (reset selection, amount...). */
export function useOnNewRound(roundId: string | undefined, onNewRound: () => void) {
  const last = useRef<string | undefined>(undefined);
  const callback = useRef(onNewRound);
  useEffect(() => {
    callback.current = onNewRound;
  }, [onNewRound]);
  useEffect(() => {
    if (roundId && roundId !== last.current) {
      last.current = roundId;
      callback.current();
    }
  }, [roundId]);
}

/**
 * The common betting state of every game: the clock, the phase, the limits, a toast, and a
 * submit helper that locks the button while the host's promise is pending.
 */
export function useBetting<TInput>(opts: {
  roundEndIso: string | undefined;
  phase: string | undefined;
  offsetMs: number;
  balance: number;
  minBet: number;
  maxBet: number;
  roundCap: number;
  myRoundTotal: number;
  errorText: (type: string, fallback: string) => string;
  send: (input: TInput) => Promise<
    | { ok: true }
    | {
        ok: false;
        errorType: string;
        message: string;
        errorMessages?: Array<{ path: string; message: string }>;
      }
  >;
}) {
  const now = useServerNow(opts.offsetMs);
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const betEnd = opts.roundEndIso ? new Date(opts.roundEndIso).getTime() : 0;
  const bettingOpen = opts.phase === "BETTING" && now < betEnd;
  const seconds = opts.roundEndIso ? Math.max(0, Math.ceil((betEnd - now) / 1000)) : 0;
  const maxAllowed = Math.max(0, Math.min(opts.maxBet, opts.balance, opts.roundCap - opts.myRoundTotal));

  const submit = async (input: TInput, amount: number) => {
    if (submitting) return;
    if (amount > opts.balance) return toast.show(opts.errorText("INSUFFICIENT_BALANCE", "Insufficient Balance"));
    setSubmitting(true);
    try {
      const outcome = await opts.send(input);
      if (!outcome.ok) {
        const detailMessage = outcome.errorMessages
          ?.map(({ path, message }) => (path ? `${path}: ${message}` : message))
          .filter(Boolean)
          .join("; ");
        toast.show(detailMessage || opts.errorText(outcome.errorType, outcome.message));
      }
    } catch {
      toast.show(opts.errorText("NETWORK", "Network problem, please try again"));
    } finally {
      setSubmitting(false);
    }
  };

  const limitHint =
    maxAllowed < opts.minBet ? (opts.balance < opts.minBet ? "Insufficient Balance" : "Round limit reached") : null;

  return { now, toast, submitting, bettingOpen, seconds, maxAllowed, submit, limitHint };
}
