import { useCallback, useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

export function useCarRacingSound() {
  const [muted, setMuted] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const mutedRef = useRef(false);
  const contextRef = useRef<AudioContext | null>(null);

  const supported =
    typeof window !== "undefined" && Boolean(window.AudioContext || window.webkitAudioContext);

  const ensureContext = useCallback(() => {
    if (mutedRef.current || typeof window === "undefined") return null;

    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      setUnavailable(true);
      return null;
    }

    if (!contextRef.current) {
      try {
        contextRef.current = new AudioContextConstructor();
      } catch (error) {
        console.error("Unable to create the car racing audio context.", error);
        setUnavailable(true);
        return null;
      }
    }

    const context = contextRef.current;
    if (context.state === "suspended") {
      void context.resume().then(
        () => setBlocked(false),
        (error: unknown) => {
          if (error instanceof DOMException && error.name === "NotAllowedError") {
            setBlocked(true);
            return;
          }
          console.error("Unable to resume the car racing audio context.", error);
          setUnavailable(true);
        }
      );
    }
    return context;
  }, []);

  const unlock = useCallback(() => {
    if (!mutedRef.current) ensureContext();
  }, [ensureContext]);

  const toggleMuted = useCallback(() => {
    if (mutedRef.current) {
      mutedRef.current = false;
      setMuted(false);
      ensureContext();
      return;
    }
    if (blocked) {
      ensureContext();
      return;
    }
    mutedRef.current = true;
    setMuted(true);
  }, [blocked, ensureContext]);

  const tone = useCallback(
    (
      frequency: number,
      duration: number,
      type: OscillatorType = "sine",
      gainValue = 0.12,
      delay = 0
    ) => {
      const context = ensureContext();
      if (!context) return;

      const now = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.02);
    },
    [ensureContext]
  );

  const playTick = useCallback(
    (urgent = false) => tone(urgent ? 920 : 640, 0.07, "triangle", urgent ? 0.14 : 0.09),
    [tone]
  );
  const playBet = useCallback(() => {
    tone(520, 0.09, "sine", 0.12);
    tone(780, 0.12, "sine", 0.12, 0.07);
  }, [tone]);
  const playWin = useCallback(() => {
    tone(523.25, 0.14, "triangle", 0.15);
    tone(659.25, 0.14, "triangle", 0.15, 0.12);
    tone(783.99, 0.14, "triangle", 0.15, 0.24);
    tone(1046.5, 0.28, "triangle", 0.16, 0.36);
  }, [tone]);
  const playLose = useCallback(() => {
    tone(330, 0.18, "sawtooth", 0.08);
    tone(240, 0.26, "sawtooth", 0.08, 0.16);
  }, [tone]);

  useEffect(
    () => () => {
      const context = contextRef.current;
      if (context && context.state !== "closed") {
        void context.close().catch((error: unknown) => {
          console.error("Unable to close the car racing audio context.", error);
        });
      }
    },
    []
  );

  return {
    muted,
    blocked,
    supported,
    unavailable,
    unlock,
    toggleMuted,
    playTick,
    playBet,
    playWin,
    playLose,
  };
}
