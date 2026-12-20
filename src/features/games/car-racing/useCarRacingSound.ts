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
    if (!AudioContextConstructor) return null;

    if (!contextRef.current) {
      try {
        contextRef.current = new AudioContextConstructor();
      } catch (error) {
        console.error("Unable to create the car racing audio context.", error);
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
        },
      );
    }
    return context;
  }, []);

  const unlock = useCallback(() => {
    if (!mutedRef.current) ensureContext();
  }, [ensureContext]);

  const toggleMuted = useCallback(() => {
    const nextMuted = !mutedRef.current;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    if (!nextMuted) ensureContext();
  }, [ensureContext]);

  const tone = useCallback(
    (
      frequency: number,
      duration: number,
      type: OscillatorType = "sine",
      volume = 0.1,
      delay = 0,
      endFrequency?: number,
    ) => {
      const context = ensureContext();
      if (!context) return;

      const start = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      if (endFrequency) {
        oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
      }
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.04);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
    },
    [ensureContext],
  );

  const playTick = useCallback(
    (remainingSeconds: number) => {
      const urgent = remainingSeconds <= 10;
      tone(urgent ? 880 : 440, 0.075, "sine", urgent ? 0.12 : 0.055);
      if (remainingSeconds <= 3) tone(1320, 0.06, "triangle", 0.04, 0.04);
    },
    [tone],
  );
  const playBet = useCallback(() => {
    tone(523.25, 0.1, "sine", 0.12);
    tone(659.25, 0.14, "sine", 0.12, 0.07);
  }, [tone]);
  const playWin = useCallback(() => {
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
      tone(frequency, 0.28, "triangle", 0.14, index * 0.09);
    });
  }, [tone]);
  const playLose = useCallback(() => {
    tone(311.13, 0.25, "triangle", 0.08);
    tone(233.08, 0.34, "triangle", 0.07, 0.18);
  }, [tone]);

  useEffect(
    () => () => {
      const context = contextRef.current;
      if (context && context.state !== "closed") {
        void context.close().catch((error: unknown) => {
          console.error("Unable to close the car racing audio context.", error);
        });
      }
      contextRef.current = null;
    },
    [],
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
