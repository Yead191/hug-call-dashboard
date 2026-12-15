import { useCallback, useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

interface RaceLoopNodes {
  master: GainNode;
  engineFilter: BiquadFilterNode;
  engines: Array<{ oscillator: OscillatorNode; gain: GainNode; baseFrequency: number }>;
  modulation: OscillatorNode;
  modulationDepth: GainNode;
  road: AudioBufferSourceNode;
  roadFilter: BiquadFilterNode;
  roadGain: GainNode;
  wind: AudioBufferSourceNode;
  windFilter: BiquadFilterNode;
  windGain: GainNode;
}

function createNoiseBuffer(context: AudioContext, duration: number) {
  const buffer = context.createBuffer(1, Math.floor(context.sampleRate * duration), context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) {
    samples[index] = (Math.random() * 2 - 1) * 0.75;
  }
  return buffer;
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

    const now = context.currentTime;
    const master = context.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.62, now + 0.85);
    master.connect(context.destination);

    const engineFilter = context.createBiquadFilter();
    engineFilter.type = "lowpass";
    engineFilter.frequency.value = 720;
    engineFilter.Q.value = 0.85;
    engineFilter.connect(master);

    const engines = [
      { type: "sawtooth" as OscillatorType, frequency: 48, gain: 0.095 },
      { type: "triangle" as OscillatorType, frequency: 96, gain: 0.055 },
      { type: "square" as OscillatorType, frequency: 192, gain: 0.012 },
    ].map(({ type, frequency, gain: volume }) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.value = volume;
      oscillator.connect(gain);
      gain.connect(engineFilter);
      oscillator.start(now);
      return { oscillator, gain, baseFrequency: frequency };
    });

    const modulation = context.createOscillator();
    const modulationDepth = context.createGain();
    modulation.type = "sine";
    modulation.frequency.value = 5.5;
    modulationDepth.gain.value = 2.8;
    modulation.connect(modulationDepth);
    modulationDepth.connect(engines[0].oscillator.frequency);
    modulation.start(now);

    const road = context.createBufferSource();
    road.buffer = createNoiseBuffer(context, 2.5);
    road.loop = true;
    const roadFilter = context.createBiquadFilter();
    roadFilter.type = "bandpass";
    roadFilter.frequency.value = 850;
    roadFilter.Q.value = 0.62;
    const roadGain = context.createGain();
    roadGain.gain.value = 0.0001;
    road.connect(roadFilter);
    roadFilter.connect(roadGain);
    roadGain.connect(master);
    road.start(now);

    const wind = context.createBufferSource();
    wind.buffer = createNoiseBuffer(context, 3);
    wind.loop = true;
    const windFilter = context.createBiquadFilter();
    windFilter.type = "highpass";
    windFilter.frequency.value = 1100;
    const windGain = context.createGain();
    windGain.gain.value = 0.0001;
    wind.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    wind.start(now);

    const launch = context.createOscillator();
    const launchGain = context.createGain();
    launch.type = "sawtooth";
    launch.frequency.setValueAtTime(72, now);
    launch.frequency.exponentialRampToValueAtTime(360, now + 0.62);
    launchGain.gain.setValueAtTime(0.0001, now);
    launchGain.gain.exponentialRampToValueAtTime(0.055, now + 0.035);
    launchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    launch.connect(launchGain);
    launchGain.connect(master);
    launch.start(now);
    launch.stop(now + 0.78);

    raceLoopRef.current = {
      master,
      engineFilter,
      engines,
      modulation,
      modulationDepth,
      road,
      roadFilter,
      roadGain,
      wind,
      windFilter,
      windGain,
    };

    return () => {
      raceLoopRef.current = null;
      const stopAt = context.currentTime + 1.1;
      master.gain.cancelScheduledValues(context.currentTime);
      master.gain.setTargetAtTime(0.0001, context.currentTime, 0.22);
      [...engines.map(({ oscillator }) => oscillator), modulation, road, wind].forEach((node) => {
        node.stop(stopAt);
      });
      window.setTimeout(() => {
        [
          master,
          engineFilter,
          ...engines.flatMap(({ oscillator, gain }) => [oscillator, gain]),
          modulation,
          modulationDepth,
          road,
          roadFilter,
          roadGain,
          wind,
          windFilter,
          windGain,
        ].forEach((node) => node.disconnect());
      }, 1200);
    };
  }, [ensureContext, muted, racing]);

  useEffect(() => {
    const nodes = raceLoopRef.current;
    const context = contextRef.current;
    if (!nodes || !context || !racing || muted) return;

    const speed = Math.max(0, Math.min(1, progress));
    const rpm = 58 + speed * 112 + Math.sin(speed * Math.PI * 8) * 7;
    const now = context.currentTime;
    nodes.engines.forEach(({ oscillator, baseFrequency }) => {
      oscillator.frequency.setTargetAtTime(rpm * (baseFrequency / 48), now, 0.14);
    });
    nodes.engineFilter.frequency.setTargetAtTime(520 + speed * 1750, now, 0.18);
    nodes.roadFilter.frequency.setTargetAtTime(650 + speed * 1500, now, 0.2);
    nodes.roadGain.gain.setTargetAtTime(0.018 + speed * 0.052, now, 0.22);
    nodes.windFilter.frequency.setTargetAtTime(1100 + speed * 2400, now, 0.2);
    nodes.windGain.gain.setTargetAtTime(0.006 + speed * 0.035, now, 0.25);
    nodes.master.gain.setTargetAtTime(0.62 + speed * 0.2, now, 0.3);
    nodes.modulation.frequency.setTargetAtTime(5 + speed * 4, now, 0.2);
  }, [muted, progress, racing]);

  const tone = useCallback(
    (
      frequency: number,
      duration: number,
      type: OscillatorType = "sine",
      gainValue = 0.12,
      delay = 0,
      endFrequency?: number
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
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainValue), start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.04);
    },
    [ensureContext]
  );

  const playTick = useCallback(
    (remainingSeconds: number) => {
      const urgent = remainingSeconds <= 10;
      tone(urgent ? 920 : 660, 0.105, "triangle", urgent ? 0.105 : 0.075);
      if (remainingSeconds <= 3) tone(1380, 0.075, "sine", 0.045, 0.045);
    },
    [tone]
  );
  const playCountdownGo = useCallback(() => {
    tone(392, 0.24, "sawtooth", 0.075, 0, 760);
    tone(587, 0.28, "triangle", 0.105, 0.07, 880);
    tone(880, 0.42, "sine", 0.12, 0.14, 1175);
  }, [tone]);
  const playBet = useCallback(() => {
    tone(520, 0.09, "sine", 0.12);
    tone(780, 0.12, "sine", 0.12, 0.07);
  }, [tone]);
  const playWin = useCallback(() => {
    [523, 659, 784, 1047, 1319].forEach((frequency, index) => {
      tone(frequency, index === 4 ? 0.62 : 0.22, index === 4 ? "sine" : "triangle", 0.115, index * 0.115);
    });
    tone(1568, 0.42, "sine", 0.045, 0.52);
  }, [tone]);
  const playLose = useCallback(() => {
    tone(392, 0.26, "triangle", 0.085, 0, 330);
    tone(311, 0.32, "sine", 0.07, 0.19, 247);
    tone(196, 0.42, "triangle", 0.055, 0.39, 165);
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
    playCountdownGo,
    playBet,
    playWin,
    playLose,
  };
}
