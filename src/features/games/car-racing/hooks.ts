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
 * HUD race clock between server timestamps. The WebGL track has its own frame loop so HUD
 * updates do not cause the whole game tree to rerender at display refresh rate.
 */
export function useRaceClock(active: boolean, startIso: string | undefined, endIso: string | undefined, offsetMs: number) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!active || !startIso || !endIso) {
      return;
    }
    const start = new Date(startIso).getTime();
    const end = new Date(endIso).getTime();
    const span = Math.max(1, end - start);
    const update = () => {
      const value = Math.min(1, Math.max(0, (serverNow(offsetMs) - start) / span));
      setT(value);
    };
    const interval = window.setInterval(update, 100);
    return () => window.clearInterval(interval);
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
