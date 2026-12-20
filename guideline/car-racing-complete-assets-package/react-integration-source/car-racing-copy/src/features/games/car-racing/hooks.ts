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
 * Race clock 0-1 between `startIso` and `endIso` (server time), updated every animation frame.
 * Joining mid-race starts at the right point.
 */
export function useRaceClock(active: boolean, startIso: string | undefined, endIso: string | undefined, offsetMs: number) {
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
