import { useCallback, useEffect, useRef, useState } from "react";

interface EngineVoice {
  oscillator: OscillatorNode;
  overtone: OscillatorNode;
  filter: BiquadFilterNode;
  gain: GainNode;
  baseHz: number;
  index: number;
}

const ENGINE_PROFILES: Record<string, { frequency: number; wave: OscillatorType }> = {
  MOTORBIKE: { frequency: 118, wave: "sawtooth" },
  SPORTS_CAR: { frequency: 86, wave: "square" },
  JEEP: { frequency: 58, wave: "triangle" },
  SEDAN: { frequency: 64, wave: "triangle" },
};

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
  const engineNodesRef = useRef<EngineVoice[]>([]);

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

  const stopVehicleMix = useCallback(() => {
    const context = contextRef.current;
    const voices = engineNodesRef.current;
    engineNodesRef.current = [];
    if (!context || voices.length === 0) return;

    const now = context.currentTime;
    voices.forEach(({ oscillator, overtone, filter, gain }) => {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0.0001, now, 0.08);
      oscillator.onended = () => {
        oscillator.disconnect();
        overtone.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
      oscillator.stop(now + 0.35);
      overtone.stop(now + 0.35);
    });
  }, []);

  const unlock = useCallback(() => {
    if (!mutedRef.current) ensureContext();
  }, [ensureContext]);

  const toggleMuted = useCallback(() => {
    const nextMuted = !mutedRef.current;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    if (nextMuted) stopVehicleMix();
    else ensureContext();
  }, [ensureContext, stopVehicleMix]);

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
  const playRaceStart = useCallback(() => {
    tone(180, 0.25, "sawtooth", 0.11);
    tone(280, 0.35, "sawtooth", 0.12, 0.12);
    tone(587.33, 0.42, "triangle", 0.15, 0.25);
  }, [tone]);
  const startVehicleMix = useCallback(
    (vehicleKeys: string[]) => {
      stopVehicleMix();
      const context = ensureContext();
      if (!context || vehicleKeys.length === 0) return;

      const now = context.currentTime;
      vehicleKeys.forEach((vehicleKey, index) => {
        const profile = ENGINE_PROFILES[vehicleKey.toUpperCase()] ?? {
          frequency: 60,
          wave: "triangle" as OscillatorType,
        };
        const oscillator = context.createOscillator();
        const overtone = context.createOscillator();
        const filter = context.createBiquadFilter();
        const gain = context.createGain();

        oscillator.type = profile.wave;
        oscillator.frequency.setValueAtTime(profile.frequency, now);
        overtone.type = "sine";
        overtone.frequency.setValueAtTime(profile.frequency * 2.02, now);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(420 + index * 65, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.012, now + 0.35);
        oscillator.connect(filter);
        overtone.connect(filter);
        filter.connect(gain);
        gain.connect(context.destination);
        oscillator.start(now);
        overtone.start(now);
        engineNodesRef.current.push({
          oscillator,
          overtone,
          filter,
          gain,
          baseHz: profile.frequency,
          index,
        });
      });
    },
    [ensureContext, stopVehicleMix],
  );
  const updateVehicleMix = useCallback((progress: number) => {
    const context = contextRef.current;
    if (!context || engineNodesRef.current.length === 0) return;

    const now = context.currentTime;
    const normalizedProgress = Math.min(1, Math.max(0, progress));
    engineNodesRef.current.forEach(({ oscillator, overtone, baseHz, index }) => {
      const rev = 1 + normalizedProgress * 0.42 + Math.sin(now * 5 + index) * 0.035;
      oscillator.frequency.setTargetAtTime(baseHz * rev, now, 0.08);
      overtone.frequency.setTargetAtTime(baseHz * 2.02 * rev, now, 0.08);
    });
  }, []);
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
      stopVehicleMix();
      const context = contextRef.current;
      if (context && context.state !== "closed") {
        void context.close().catch((error: unknown) => {
          console.error("Unable to close the car racing audio context.", error);
        });
      }
      contextRef.current = null;
    },
    [stopVehicleMix],
  );

  return {
    muted,
    blocked,
    supported,
    unavailable,
    unlock,
    toggleMuted,
    playTick,
    playRaceStart,
    startVehicleMix,
    updateVehicleMix,
    stopVehicleMix,
    playBet,
    playWin,
    playLose,
  };
}
