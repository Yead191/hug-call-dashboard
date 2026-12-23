import { readSoundEnabled } from "./soundPref";

type ToneType = OscillatorType;

class LuckyWheelSound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private enabled = true;
  private spinTimer = 0;

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    this.applyMute();
    if (!enabled) this.stopSpin();
  }

  isEnabled() {
    return this.enabled;
  }

  masterGain() {
    return this.master?.gain.value ?? (this.enabled ? 1 : 0);
  }

  init() {
    this.enabled = readSoundEnabled();
    if (!this.ctx) {
      const Ctor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) {
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.enabled ? 1 : 0;
        this.master.connect(this.ctx.destination);
      }
    }
    if (this.ctx?.state === "suspended") void this.ctx.resume();
    this.applyMute();
  }

  applyMute() {
    if (!this.ctx || !this.master) return;
    this.master.gain.setValueAtTime(this.enabled ? 1 : 0, this.ctx.currentTime);
  }

  click() {
    this.playTone(640, "triangle", 0.06, 0.08);
  }

  betPlaced() {
    this.playTone(523.25, "sine", 0.1, 0.14, 0);
    this.playTone(659.25, "sine", 0.14, 0.14, 0.07);
  }

  tick(urgent = false) {
    this.playTone(urgent ? 880 : 440, "sine", 0.07, urgent ? 0.12 : 0.05);
  }

  spinStart() {
    this.playTone(180, "sawtooth", 0.22, 0.1, 0);
    this.playTone(280, "sawtooth", 0.3, 0.1, 0.1);
    this.startSpin();
  }

  result() {
    this.stopSpin();
    [523.25, 659.25, 783.99].forEach((note, index) => {
      this.playTone(note, "triangle", 0.22, 0.14, index * 0.08);
    });
  }

  startSpin() {
    this.stopSpin();
    if (!this.enabled) return;
    this.init();
    this.spinTimer = window.setInterval(() => {
      this.playTone(220 + Math.random() * 180, "square", 0.04, 0.035);
    }, 90);
  }

  stopSpin() {
    if (!this.spinTimer) return;
    window.clearInterval(this.spinTimer);
    this.spinTimer = 0;
  }

  dispose() {
    this.stopSpin();
  }

  private playTone(freq: number, type: ToneType, duration: number, vol: number, delay = 0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + duration);
  }
}

export const luckyWheelSound = new LuckyWheelSound();
