# Car Racing Game — Sound System Implementation Guide

> **এই ডকুমেন্টটি কী:** এটি শুধুমাত্র Car Racing Game-এর জন্য তৈরি Sound System-এর সম্পূর্ণ implementation guide এবং source-code reference। এখানে countdown, race track/engine, race start, winner, loser, mute/unmute এবং React integration-এর কোড ও নির্দেশনা দেওয়া আছে।
>
> **কীভাবে ব্যবহার করবেন:** এই Markdown ফাইলটি আপনার Car Racing project-এর root-এ রাখুন এবং নিচের **Implementation Prompt**-টি AI coding agent/ডেভেলপারকে দিন। তাকে আপনার বিদ্যমান UI ও game flow না বদলে এই sound system-টি বর্তমান Car Racing game-এর মধ্যে integrate করতে বলুন।

## 1. Sound scope

এই sound system শুধুমাত্র car racing experience-এর জন্য। এতে রয়েছে:

| Sound | কখন বাজবে | Function |
|---|---|---|
| Countdown tick | Countdown-এর প্রতিটি সেকেন্ডে | `countdownTick(number)` |
| Countdown GO | Betting/countdown শেষ হয়ে race শুরু হলে | `countdownGo()` |
| Racing track | Race চলার পুরো সময় | `startRace()` |
| Engine/road acceleration | Race progress বা speed বদলালে | `updateRace(progress)` |
| Race finish fade-out | Race শেষ হলে | `stopRace()` |
| Winner | Player জিতলে | `winner()` |
| Loser | Player হারলে | `loser()` |
| Sound control | User mute/unmute করলে | `setMuted(boolean)` |

সব sound browser-এর **Web Audio API** দিয়ে synthesize হয়। কোনো MP3/WAV file বা external audio library প্রয়োজন হয় না।

## 2. Countdown sound behaviour

Countdown duration hard-code করে 3 seconds ধরে নেওয়া যাবে না। Game state/timer থেকে পাওয়া actual remaining seconds ব্যবহার করতে হবে।

- Countdown যত সেকেন্ডেরই হোক, timer যখন এক সেকেন্ড কমবে তখন ঠিক একবার tick বাজবে।
- শেষ 3, 2, 1 সেকেন্ডে tick আরও bright/urgent হবে।
- Countdown 10, 5 বা 12 seconds হলে সেই duration অনুযায়ী sound চলবে; sound system নিজে countdown timer তৈরি করবে না।
- Countdown শেষ হয়ে `RUNNING` phase শুরু হলে `countdownGo()` একবার বাজবে।
- React-এ `previousCountdownSeconds` বা equivalent ref/state ব্যবহার করে duplicate tick ঠেকাতে হবে।
- Timer re-render বা প্রতি frame update হলে একই second-এ একাধিক tick বাজানো যাবে না।

## 3. Racing track sound behaviour

Race sound-ই এই experience-এর প্রধান sound layer। এটি race চলার সময় continuous loop হবে এবং race progress অনুযায়ী পরিবর্তিত হবে।

Layer-গুলো:
1. **Engine body:** low-frequency engine tone।
2. **Engine harmonics:** engine-এর higher harmonics, যাতে sound পাতলা oscillator beep-এর মতো না শোনায়।
3. **RPM modulation:** engine vibration/rev-এর অনুভূতি।
4. **Road/tire rumble:** filtered noise দিয়ে tyre/road texture।
5. **Wind rush:** speed বাড়ার সঙ্গে বাতাসের শব্দ বাড়বে।
6. **Acceleration sweep:** race শুরুতে short rising rev।
7. **Smooth fade-out:** race শেষ হলে abrupt cut নয়; master gain fade করে nodes clean up করতে হবে।

`updateRace(progress)`-এ progress `0` থেকে `1`-এর মধ্যে clamp করতে হবে। Game-এর real race progress/speed value ব্যবহার করতে হবে; শুধু timer বা animation-এর সঙ্গে sync না থাকলে sound ও visual race mismatch হতে পারে।

> **গুরুত্বপূর্ণ:** `progress` হলো normalized value। `0` = race শুরু/কম speed, `1` = race শেষ/সর্বোচ্চ race progress। Game যদি actual speed/RPM দেয়, তাহলে সেটিকে এই 0–1 range-এ map করা যাবে।

## 4. Winner / Loser behaviour

- Result state final হওয়ার পর একবারই result sound বাজবে।
- Player-এর settlement/result data থেকেই win বা lose নির্ধারণ করতে হবে।
- শুধু race-এর winning vehicle দেখে player জিতেছে ধরে নেওয়া যাবে না; player-এর placed bet/selected option এবং payout/settlement মিলিয়ে দেখতে হবে।
- নতুন round শুরু হলে আগের result sound পুনরায় বাজবে না।

## 5. Browser and mobile requirements

- Browser-এর autoplay restriction-এর কারণে প্রথম user gesture (যেমন Bet button, Start button বা game surface tap) থেকে `unlock()` call করতে হবে।
- `AudioContext` একবার তৈরি করে reuse করতে হবে; প্রতি tick বা প্রতি render-এ নতুন context তৈরি করা যাবে না।
- iOS Safari এবং Android Chrome-এ suspended AudioContext হলে user gesture-এর পর `resume()` করতে হবে।
- Mute করলে চলমান race sound বন্ধ/fade করতে হবে এবং muted অবস্থায় নতুন sound বাজবে না।
- Component unmount হলে audio nodes এবং AudioContext cleanup করতে হবে।
- Sound volume balanced রাখতে হবে; race engine যেন countdown/result sound ঢেকে না ফেলে।
- Browser-এ Web Audio API না থাকলে game sound ছাড়াও game স্বাভাবিকভাবে চলতে হবে।

## 6. Standalone JavaScript sound module

নিচের code-টি `car-racing-sounds.js` নামে রাখতে পারেন। এটি vanilla HTML/JavaScript integration-এর জন্য।

### Include the module

```html
<script src="/path/to/car-racing-sounds.js"></script>
```

### API usage

```javascript
// প্রথম user interaction-এর মধ্যে একবার call করুন
await CarRacingSounds.unlock();

// Countdown timer-এর remaining seconds কমলে একবার:
CarRacingSounds.countdownTick(3);
CarRacingSounds.countdownTick(2);
CarRacingSounds.countdownTick(1);

// Countdown শেষ, race শুরু:
CarRacingSounds.countdownGo();
CarRacingSounds.startRace();

// Race চলাকালীন বারবার real progress পাঠান:
CarRacingSounds.updateRace(0.0);
CarRacingSounds.updateRace(0.35);
CarRacingSounds.updateRace(0.7);
CarRacingSounds.updateRace(1.0);

// Race শেষ:
CarRacingSounds.stopRace();

// Result:
if (playerWon) {
  CarRacingSounds.winner();
} else {
  CarRacingSounds.loser();
}

// Sound toggle:
CarRacingSounds.setMuted(true);  // mute
CarRacingSounds.setMuted(false); // unmute

// পুরো game/audio lifecycle শেষ হলে:
CarRacingSounds.dispose();
```

### Full JavaScript source — `car-racing-sounds.js`

```javascript
/*
 * CAR RACING GAME — SOUND MODULE
 * ------------------------------------------------------------
 * All sounds are synthesized in the browser with Web Audio API.
 * No external audio files or libraries are required.
 *
 * SOUND MAP
 * 1) countdownTick() / countdownGo() : countdown 3, 2, 1, GO
 * 2) startRace() + updateRace(progress) + stopRace() : racing track
 *    layered engine rev, tire/road rumble, wind and acceleration
 * 3) winner() : winning / victory result
 * 4) loser()  : losing / defeat result
 *
 * QUICK INTEGRATION:
 *   <script src="car-racing-sounds.js"></script>
 *   // Call from a user gesture first (e.g. Start / Bet button):
 *   CarRacingSounds.unlock();
 *   CarRacingSounds.countdownTick(3); // call for 3, 2, 1
 *   CarRacingSounds.countdownGo();    // when race begins
 *   CarRacingSounds.startRace();
 *   CarRacingSounds.updateRace(0.45); // progress from 0 to 1, repeatedly
 *   CarRacingSounds.stopRace();       // at finish
 *   CarRacingSounds.winner();         // if player wins
 *   CarRacingSounds.loser();          // if player loses
 *   CarRacingSounds.setMuted(true);   // optional mute
 */
(() => {
  'use strict';

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  let audio = null;
  let muted = false;
  let race = null;

  function getContext() {
    if (muted || !AudioContextClass) return null;
    audio ||= new AudioContextClass();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    return audio;
  }

  function masterGain(ctx, volume = 1) {
    const gain = ctx.createGain();
    gain.gain.value = volume;
    gain.connect(ctx.destination);
    return gain;
  }

  function envelope(ctx, gain, start, peak, attack = 0.025, release = 0.2) {
    gain.gain.cancelScheduledValues(start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + attack + release);
  }

  function tone(freq, duration, type = 'sine', volume = 0.12, delay = 0, endFreq = null) {
    const ctx = getContext();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), start + duration);
    envelope(ctx, gain, start, volume, 0.018, Math.max(0.04, duration - 0.02));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.04);
  }

  function noiseBuffer(ctx, seconds = 2) {
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.75;
    return buffer;
  }

  // 1. COUNTDOWN: short arcade tick; final count has a brighter double hit.
  function countdownTick(number = 3) {
    const n = Number(number);
    const urgent = n <= 3;
    tone(urgent ? 920 : 660, 0.105, 'triangle', urgent ? 0.105 : 0.075);
    if (urgent) tone(1380, 0.075, 'sine', 0.045, 0.045);
  }

  function countdownGo() {
    tone(392, 0.24, 'sawtooth', 0.075, 0, 760);
    tone(587, 0.28, 'triangle', 0.105, 0.07, 880);
    tone(880, 0.42, 'sine', 0.12, 0.14, 1175);
  }

  // 2. RACING TRACK: synthesized engine + road/tire rumble + wind.
  function startRace() {
    stopRace();
    const ctx = getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const out = masterGain(ctx, 1);
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.72, now + 0.85);
    master.connect(out);

    // Deep engine body and harmonics.
    const engineFilter = ctx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 720;
    engineFilter.Q.value = 0.85;
    engineFilter.connect(master);

    const engineOscillators = [
      { type: 'sawtooth', freq: 48, gain: 0.095 },
      { type: 'triangle', freq: 96, gain: 0.055 },
      { type: 'square', freq: 192, gain: 0.012 }
    ];
    const engineNodes = engineOscillators.map((spec) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = spec.type;
      osc.frequency.value = spec.freq;
      gain.gain.value = spec.gain;
      osc.connect(gain);
      gain.connect(engineFilter);
      osc.start(now);
      return { osc, gain, base: spec.freq };
    });

    // Subtle engine vibration / RPM flutter.
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 5.5;
    lfoGain.gain.value = 2.8;
    lfo.connect(lfoGain);
    lfoGain.connect(engineNodes[0].osc.frequency);
    lfo.start(now);

    // Road and tire noise: filtered stereo-like moving noise layer.
    const road = ctx.createBufferSource();
    road.buffer = noiseBuffer(ctx, 2.5);
    road.loop = true;
    const roadFilter = ctx.createBiquadFilter();
    roadFilter.type = 'bandpass';
    roadFilter.frequency.value = 850;
    roadFilter.Q.value = 0.62;
    const roadGain = ctx.createGain();
    roadGain.gain.value = 0.0001;
    road.connect(roadFilter);
    roadFilter.connect(roadGain);
    roadGain.connect(master);
    road.start(now);

    // Air rush / wind layer.
    const wind = ctx.createBufferSource();
    wind.buffer = noiseBuffer(ctx, 3);
    wind.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'highpass';
    windFilter.frequency.value = 1100;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.0001;
    wind.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    wind.start(now);

    // Race launch rev: quick rising engine sweep.
    const launch = ctx.createOscillator();
    const launchGain = ctx.createGain();
    launch.type = 'sawtooth';
    launch.frequency.setValueAtTime(72, now);
    launch.frequency.exponentialRampToValueAtTime(360, now + 0.62);
    envelope(ctx, launchGain, now, 0.055, 0.035, 0.65);
    launch.connect(launchGain);
    launchGain.connect(master);
    launch.start(now);
    launch.stop(now + 0.78);

    race = {
      ctx, out, master, engineFilter, engineNodes, lfo, lfoGain,
      road, roadFilter, roadGain, wind, windFilter, windGain,
      stopped: false
    };
    updateRace(0.08);
  }

  // Call repeatedly with race progress from 0.0 to 1.0.
  function updateRace(progress = 0) {
    if (!race || race.stopped) return;
    const p = Math.max(0, Math.min(1, Number(progress) || 0));
    const t = race.ctx.currentTime;
    const rpm = 58 + p * 112 + Math.sin(p * Math.PI * 8) * 7;

    race.engineNodes.forEach((node, index) => {
      node.osc.frequency.setTargetAtTime(rpm * (index === 0 ? 1 : index === 1 ? 2 : 4), t, 0.14);
    });
    race.engineFilter.frequency.setTargetAtTime(520 + p * 1750, t, 0.18);
    race.roadFilter.frequency.setTargetAtTime(650 + p * 1500, t, 0.2);
    race.roadGain.gain.setTargetAtTime(0.018 + p * 0.052, t, 0.22);
    race.windFilter.frequency.setTargetAtTime(1100 + p * 2400, t, 0.2);
    race.windGain.gain.setTargetAtTime(0.006 + p * 0.035, t, 0.25);
    race.master.gain.setTargetAtTime(0.62 + p * 0.2, t, 0.3);
    race.lfo.frequency.setTargetAtTime(5 + p * 4, t, 0.2);
  }

  function stopRace() {
    if (!race || race.stopped) return;
    const r = race;
    race = null;
    r.stopped = true;
    const t = r.ctx.currentTime;
    r.master.gain.cancelScheduledValues(t);
    r.master.gain.setTargetAtTime(0.0001, t, 0.22);
    r.out.gain.setTargetAtTime(0.0001, t, 0.28);
    window.setTimeout(() => {
      [
        ...r.engineNodes.map((n) => n.osc), r.lfo, r.road, r.wind
      ].forEach((node) => { try { node.stop(); node.disconnect(); } catch (_) {} });
      [r.out, r.master, r.engineFilter, ...r.engineNodes.map(n => n.gain), r.lfoGain,
        r.roadFilter, r.roadGain, r.windFilter, r.windGain
      ].forEach((node) => { try { node.disconnect(); } catch (_) {} });
    }, 1100);
  }

  // 3. WINNER: bright ascending arcade victory fanfare.
  function winner() {
    [523, 659, 784, 1047, 1319].forEach((freq, i) => {
      tone(freq, i === 4 ? 0.62 : 0.22, i === 4 ? 'sine' : 'triangle', 0.115, i * 0.115);
    });
    tone(1568, 0.42, 'sine', 0.045, 0.52);
  }

  // 4. LOSER: soft descending result cue, intentionally less harsh.
  function loser() {
    tone(392, 0.26, 'triangle', 0.085, 0, 330);
    tone(311, 0.32, 'sine', 0.07, 0.19, 247);
    tone(196, 0.42, 'triangle', 0.055, 0.39, 165);
  }

  function unlock() {
    const ctx = getContext();
    if (!ctx) return Promise.resolve(false);
    return ctx.resume().then(() => true).catch(() => false);
  }

  function setMuted(value) {
    muted = Boolean(value);
    if (muted) stopRace();
    else if (audio && audio.state === 'suspended') audio.resume().catch(() => {});
  }

  function dispose() {
    stopRace();
    if (audio && audio.state !== 'closed') audio.close().catch(() => {});
    audio = null;
  }

  window.CarRacingSounds = Object.freeze({
    unlock,
    countdownTick,
    countdownGo,
    startRace,
    updateRace,
    stopRace,
    winner,
    loser,
    setMuted,
    dispose
  });
})();
```

## 7. Existing React/TypeScript implementation

আপনার React project-এ sound hook-এর pattern হলো `useCarRacingSound(racing, progress)`। Hook-টি component থেকে `racing` state এবং normalized race progress নেয়; তারপর AudioContext, engine loop, noise layer, countdown/result tones, mute/unlock ও cleanup পরিচালনা করে।

নিচের code হলো project-এর `src/features/games/car-racing/useCarRacingSound.ts`-এ থাকা sound hook source reference। Integration করার সময় বর্তমান game-এর phase, timer, result এবং sound toggle-এর সঙ্গে এটিকে মিলিয়ে নিন।

### Full React hook source — `useCarRacingSound.ts`

```tsx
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
  noise: AudioBufferSourceNode;
  noiseGain: GainNode;
  noiseFilter: BiquadFilterNode;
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
    const noise = context.createBufferSource();
    const noiseGain = context.createGain();
    const noiseFilter = context.createBiquadFilter();
    const noiseBuffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) noiseData[i] = (Math.random() * 2 - 1) * 0.35;
    const now = context.currentTime;
    noise.buffer = noiseBuffer;
    noise.loop = true;
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 680;
    noiseFilter.Q.value = 0.7;
    noiseGain.gain.setValueAtTime(0, now);
    noiseGain.gain.linearRampToValueAtTime(0.012, now + 0.5);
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
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(context.destination);
    modulation.connect(modulationDepth);
    modulationDepth.connect(engine.frequency);

    engine.start();
    harmonic.start();
    bass.start();
    modulation.start();
    noise.start();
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
      noise,
      noiseGain,
      noiseFilter,
    };

    return () => {
      raceLoopRef.current = null;
      const stopAt = context.currentTime + 0.25;
      [engineGain, harmonicGain, bassGain, noiseGain].forEach((gain) => {
        gain.gain.cancelScheduledValues(context.currentTime);
        gain.gain.setTargetAtTime(0, context.currentTime, 0.07);
      });
      [engine, harmonic, bass, modulation, noise].forEach((oscillator) => oscillator.stop(stopAt));
      window.setTimeout(() => {
        [engine, harmonic, bass, modulation, noise].forEach((oscillator) => oscillator.disconnect());
        [modulationDepth, engineGain, harmonicGain, bassGain, filter, noiseGain, noiseFilter].forEach((node) =>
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
    nodes.filter.frequency.setTargetAtTime(340 + speed * 900, now, 0.16);
    nodes.noiseFilter.frequency.setTargetAtTime(520 + speed * 1250, now, 0.18);
    nodes.noiseGain.gain.setTargetAtTime(0.009 + speed * 0.018, now, 0.2);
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
    (urgent = false) => {
      tone(urgent ? 1046 : 660, urgent ? 0.12 : 0.085, "sine", urgent ? 0.13 : 0.075);
      if (urgent) tone(1568, 0.075, "triangle", 0.045, 0.025);
    },
    [tone]
  );
  const playGo = useCallback(() => {
    tone(392, 0.16, "sawtooth", 0.07);
    tone(587.33, 0.2, "triangle", 0.12, 0.055);
    tone(880, 0.32, "sine", 0.14, 0.11);
  }, [tone]);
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
    playGo,
    playBet,
    playWin,
    playLose,
  };
}
```

## 8. React game integration pattern

নিচের উদাহরণটি integration pattern বোঝানোর জন্য। আপনার project-এর existing variable/type/API অনুযায়ী adapt করতে হবে; blindly duplicate hook বা duplicate AudioContext তৈরি করবেন না।

```tsx
const raceSound = useCarRacingSound(phase === "RUNNING", raceProgress);

const previousCountdownSeconds = useRef<number | null>(null);
const previousPhase = useRef<GamePhase | undefined>(undefined);
const previousResultId = useRef<string | null>(null);

// Countdown: seconds value কমলে একবার sound
useEffect(() => {
  if (phase !== "BETTING" || seconds <= 0) {
    previousCountdownSeconds.current = null;
    return;
  }

  const previous = previousCountdownSeconds.current;
  if (previous !== null && seconds < previous) {
    raceSound.playTick(seconds <= 3);
  }
  previousCountdownSeconds.current = seconds;
}, [phase, seconds, raceSound.playTick]);

// Betting থেকে Running-এ গেলে GO sound একবার
useEffect(() => {
  if (previousPhase.current === "BETTING" && phase === "RUNNING") {
    raceSound.playGo();
  }
  previousPhase.current = phase;
}, [phase, raceSound.playGo]);

// Settlement/result id বদলালে result sound একবার
useEffect(() => {
  if (settled?.roundId && settled.roundId !== previousResultId.current) {
    if (settled.won) raceSound.playWin();
    else raceSound.playLose();
    previousResultId.current = settled.roundId;
  }
}, [settled?.roundId, settled?.won, raceSound.playWin, raceSound.playLose]);

// User interaction-এর সময় audio unlock
<div onPointerDownCapture={raceSound.unlock}>
  {/* existing car racing UI */}
</div>

// Existing sound icon/button:
<button onClick={raceSound.toggleMuted}>
  {raceSound.muted ? "Unmute" : "Mute"}
</button>
```

**Integration সতর্কতা:** যদি project-এর বর্তমান hook already countdown, GO, winner/loser এবং racing loop চালায়, তাহলে দ্বিতীয় sound system পাশাপাশি যোগ করবেন না। Existing hook-টিকে এই guide-এর প্রয়োজন অনুযায়ী update/replace করুন, যাতে একই event-এ double sound না হয়।

## 9. Implementation Prompt — copy and give to your coding agent

নিচের prompt-টি সম্পূর্ণ কপি করে আপনার Car Racing project-এর সঙ্গে এই Markdown file reference হিসেবে দিন:

> **PROMPT START**
>
> Read this entire `CAR_RACING_SOUND_SYSTEM.md` file and implement its sound system inside my existing Car Racing game.
>
> ### Primary objective
> Integrate a polished, layered, mobile-friendly car racing sound experience into the existing game. This sound system is exclusively for the Car Racing game.
>
> ### Before coding
> 1. Inspect the existing project structure and identify the actual Car Racing game entry component, game phases, countdown/timer source, race progress/animation source, settlement/result logic, sound toggle and existing sound implementation.
> 2. Inspect all existing sound-related files before changing anything. Reuse the current architecture where appropriate.
> 3. Do not create duplicate AudioContexts, duplicate sound hooks, duplicate countdown events or overlapping engine loops.
>
> ### Required sounds
> 1. Countdown tick: play exactly once whenever the actual countdown remaining-seconds value decreases. It must automatically support any configured countdown duration; do not assume the countdown is always 3 seconds. Make the final 3, 2, 1 ticks more urgent.
> 2. GO/start: play once when the game transitions from betting/countdown to the RUNNING phase.
> 3. Racing track: play a continuous layered engine/road/wind sound for the entire RUNNING phase. Include engine body, harmonics, RPM modulation, road/tire rumble, wind rush and a short acceleration/rev-up at race start.
> 4. Dynamic racing: continuously update engine pitch, harmonics, filter cutoff and road/wind intensity from the real normalized race progress or speed. Clamp progress to 0–1. Keep sound synchronized with the visual race.
> 5. Race end: smoothly fade out and stop all racing audio nodes when the race ends, is cancelled, the component unmounts or sound is muted.
> 6. Winner: play once only when the current player's settlement confirms a win.
> 7. Loser: play once only when the current player's settlement confirms a loss. Do not infer player loss merely from another vehicle winning.
> 8. Sound toggle: existing mute/unmute control must control every sound layer consistently.
>
> ### Technical requirements
> - Use the Web Audio API; do not require external MP3/WAV files or third-party audio libraries unless the project already has a deliberate audio asset pipeline.
> - Follow the code and API documented in this Markdown file.
> - Reuse one AudioContext and resume it after a real user gesture to comply with browser autoplay restrictions.
> - Support mobile Safari and Android Chrome as far as Web Audio API permits.
> - Prevent repeated countdown ticks caused by React re-renders or frequent timer updates.
> - Prevent duplicate GO/result sounds across renders and round transitions.
> - Use gain envelopes and smooth parameter transitions; avoid clicks, harsh clipping and abrupt audio cuts.
> - Keep the racing sound immersive but not excessively loud. Countdown and result feedback must remain audible above the engine.
> - Clean up timers, animation callbacks, oscillators, buffer sources, gain/filter nodes and AudioContext appropriately.
> - If audio is unsupported or blocked, the game must remain fully playable and must not crash.
>
> ### UI and game logic constraints
> - Preserve the existing Car Racing UI, layout, responsive behaviour, betting flow, game rules, backend/API calls and result calculations.
> - Do not redesign the game or change its visual style.
> - Do not change the race winner algorithm, payout, balance, bet handling or server-authoritative result.
> - Do not add unrelated sounds or apply this sound system to other games.
>
> ### Validation
> 1. Verify countdown sound for the actual configured duration, including a duration longer than 3 seconds.
> 2. Verify exactly one GO sound per race.
> 3. Verify racing engine/road/wind layers start and stop with the RUNNING phase.
> 4. Verify progress changes the engine pitch and road/wind intensity smoothly.
> 5. Verify winner and loser sounds are triggered exactly once from the player's final settlement.
> 6. Verify mute/unmute and first-tap audio unlock on desktop and mobile layouts.
> 7. Verify no audio continues after race completion, unmount or mute.
> 8. Run the project's available lint, type-check and build commands. Report any checks that cannot be run and why.
>
> ### Deliverables
> - Implement the sound system in the correct existing project files.
> - Keep the implementation modular and maintainable.
> - Summarize which files were changed and how each sound event is connected.
> - Report test/build results honestly. Do not claim a test passed unless it was actually run.
>
> **PROMPT END**

## 10. Important implementation notes

- এই file-এ standalone JavaScript module এবং React/TypeScript hook—দুই ধরনের implementation reference আছে। আপনার app যে framework ব্যবহার করে, সেই অনুযায়ী **একটি implementation path** বেছে নিন।
- React app হলে সাধারণত React hook approach ব্যবহার করাই ভালো। Vanilla HTML app হলে standalone `CarRacingSounds` module ব্যবহার করুন।
- একই game-এ দুই implementation একসঙ্গে চালালে sound double হতে পারে।
- Countdown-এর source of truth হবে game timer; sound module timer নিয়ন্ত্রণ করবে না।
- Race progress-এর source of truth হবে game animation/server timing; sound নিজে race outcome বা winner নির্ধারণ করবে না।
- এই sound layer কেবল audio feedback; এটি backend, betting বা game result logic-এর বিকল্প নয়।
