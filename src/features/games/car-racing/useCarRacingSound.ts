import { useCallback, useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

interface RaceLoopNodes {
  engine: OscillatorNode;
  harmonic: OscillatorNode;
  bass: OscillatorNode;
  modulation: OscillatorNode;
  modulationDepth: GainNode;
  engineGain: GainNode;
  harmonicGain: GainNode;
  bassGain: GainNode;
  filter: BiquadFilterNode;
}

export function useCarRacingSound(racing: boolean, progress: number) {
  const [muted, setMuted] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const mutedRef = useRef(false);
  const contextRef = useRef<AudioContext | null>(null);
  const raceLoopRef = useRef<RaceLoopNodes | null>(null);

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

  useEffect(() => {
    if (!racing || muted) return;
    const context = ensureContext();
    if (!context) return;

    const engine = context.createOscillator();
    const harmonic = context.createOscillator();
    const bass = context.createOscillator();
    const modulation = context.createOscillator();
    const modulationDepth = context.createGain();
    const engineGain = context.createGain();
    const harmonicGain = context.createGain();
    const bassGain = context.createGain();
    const filter = context.createBiquadFilter();
    const now = context.currentTime;
    const frequency = 64;

    engine.type = "sawtooth";
    engine.frequency.value = frequency;
    harmonic.type = "triangle";
    harmonic.frequency.value = frequency * 2;
    bass.type = "sine";
    bass.frequency.value = 32;
    modulation.type = "sine";
    modulation.frequency.value = 2.4;
    modulationDepth.gain.value = 4;
    filter.type = "lowpass";
    filter.frequency.value = 340;

    engineGain.gain.setValueAtTime(0, now);
    engineGain.gain.linearRampToValueAtTime(0.026, now + 0.3);
    harmonicGain.gain.setValueAtTime(0, now);
    harmonicGain.gain.linearRampToValueAtTime(0.005, now + 0.3);
    bassGain.gain.setValueAtTime(0, now);
    bassGain.gain.linearRampToValueAtTime(0.01, now + 0.3);

    engine.connect(filter);
    filter.connect(engineGain);
    filter.connect(harmonicGain);
    engineGain.connect(context.destination);
    harmonicGain.connect(context.destination);
    bass.connect(bassGain);
    bassGain.connect(context.destination);
    modulation.connect(modulationDepth);
    modulationDepth.connect(engine.frequency);

    engine.start();
    harmonic.start();
    bass.start();
    modulation.start();
    raceLoopRef.current = {
      engine,
      harmonic,
      bass,
      modulation,
      modulationDepth,
      engineGain,
      harmonicGain,
      bassGain,
      filter,
    };

    return () => {
      raceLoopRef.current = null;
      const stopAt = context.currentTime + 0.25;
      [engineGain, harmonicGain, bassGain].forEach((gain) => {
        gain.gain.cancelScheduledValues(context.currentTime);
        gain.gain.setTargetAtTime(0, context.currentTime, 0.07);
      });
      [engine, harmonic, bass, modulation].forEach((oscillator) => oscillator.stop(stopAt));
      window.setTimeout(() => {
        [engine, harmonic, bass, modulation].forEach((oscillator) => oscillator.disconnect());
        [modulationDepth, engineGain, harmonicGain, bassGain, filter].forEach((node) =>
          node.disconnect()
        );
      }, 350);
    };
  }, [ensureContext, muted, racing]);

  useEffect(() => {
    const nodes = raceLoopRef.current;
    const context = contextRef.current;
    if (!nodes || !context || !racing || muted) return;

    const speed = Math.max(0, Math.min(1, progress));
    const frequency = 64 + speed * 62;
    const now = context.currentTime;
    nodes.engine.frequency.setTargetAtTime(frequency, now, 0.12);
    nodes.harmonic.frequency.setTargetAtTime(frequency * 2, now, 0.12);
    nodes.bass.frequency.setTargetAtTime(32 + speed * 31, now, 0.12);
    nodes.filter.frequency.setTargetAtTime(340 + speed * 400, now, 0.16);
  }, [muted, progress, racing]);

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
