/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
/* HUG RACING engine for the dashboard game screen. */
import * as THREE from "three";
import {
  engineBodyType,
  hugIdFromKey,
  interpolatePlanProgress,
  nextServerClock,
  optionKeyFromHugId,
  poolForHugId,
  remainingMs,
  resolveVehicleArt,
} from "./liveMap";
import {
  DEMO_PLAYER_EVENT,
  DEMO_PLAYING_MAX,
  nextDemoPlayingCount,
  readDemoPlayerEnabled,
} from "./demoPlayer";
import { readSoundEnabled, writeSoundEnabled } from "./soundPref";

export function mountHugRacing(root: HTMLElement, live) {

  /**
   * ============================================================================
   * HUGCALL CAR RACING 3D - TRUE WEBGL (THREE.JS) GAME ENGINE
   * ============================================================================
   */

  // --------------------------------------------------------------------------
  // 1. VEHICLE ROSTER (8 SHOWCASE VEHICLES WITH ACCURATE LIVERIES & ANGLES)
  // --------------------------------------------------------------------------
  const VEHICLES = [
    {
      id: 'bike',
      name: 'Bike',
      subtitle: 'Sport Superbike',
      initial: 'B',
      multiplier: 4.5,
      weight: 12,
      poolBase: 1740,
      colorHex: 0xdc2626,
      accentHex: 0x18181b,
      stripeHex: 0xfca5a5,
      rimHex: 0x27272a,
      cssColor: '#ef4444',
      bodyType: 'bike'
    },
    {
      id: 'supercar',
      name: 'Super Car',
      subtitle: 'Orange V12 Aero',
      initial: 'C',
      multiplier: 3.4,
      weight: 15,
      poolBase: 2050,
      colorHex: 0xf97316,
      accentHex: 0x111827,
      stripeHex: 0xffedd5,
      rimHex: 0x1f2937,
      cssColor: '#f97316',
      bodyType: 'supercar'
    },
    {
      id: 'sportscar',
      name: 'Sports Car',
      subtitle: 'Twin-Stripe Coupe',
      initial: 'S',
      multiplier: 3.2,
      weight: 16,
      poolBase: 1893,
      colorHex: 0xef4444,
      accentHex: 0x111827,
      stripeHex: 0x09090b,
      rimHex: 0x334155,
      cssColor: '#f87171',
      bodyType: 'sportscar'
    },
    {
      id: 'jeep',
      name: 'Jeep',
      subtitle: 'Olive 4x4 Trail',
      initial: 'J',
      multiplier: 2.8,
      weight: 19,
      poolBase: 2145,
      colorHex: 0x658328,
      accentHex: 0x1e2416,
      stripeHex: 0xa3e635,
      rimHex: 0x18181b,
      cssColor: '#84cc16',
      bodyType: 'jeep'
    },
    {
      id: 'familycar',
      name: 'Family Car',
      subtitle: 'White Touring MPV',
      initial: 'F',
      multiplier: 3.6,
      weight: 14,
      poolBase: 1780,
      colorHex: 0xf8fafc,
      accentHex: 0x334155,
      stripeHex: 0xcbd5e1,
      rimHex: 0x94a3b8,
      cssColor: '#e2e8f0',
      bodyType: 'familycar'
    },
    {
      id: 'tractor',
      name: 'Tractor',
      subtitle: 'Heavy Field 4WD',
      initial: 'A',
      multiplier: 4.8,
      weight: 10,
      poolBase: 1420,
      colorHex: 0x15803d,
      accentHex: 0x14532d,
      stripeHex: 0xfacc15,
      rimHex: 0xfacc15,
      cssColor: '#22c55e',
      bodyType: 'tractor'
    },
    {
      id: 'monstertruck',
      name: 'Monster Truck',
      subtitle: 'Flame Crusher 4x4',
      initial: 'M',
      multiplier: 5.0,
      weight: 9,
      poolBase: 1590,
      colorHex: 0x2563eb,
      accentHex: 0xf97316,
      stripeHex: 0xf97316,
      rimHex: 0x64748b,
      cssColor: '#3b82f6',
      bodyType: 'monster'
    },
    {
      id: 'truck',
      name: 'Truck',
      subtitle: 'Yellow Cargo Hauler',
      initial: 'T',
      multiplier: 4.2,
      weight: 11,
      poolBase: 1680,
      colorHex: 0xeab308,
      accentHex: 0x1e293b,
      stripeHex: 0xfef08a,
      rimHex: 0xe2e8f0,
      cssColor: '#eab308',
      bodyType: 'truck'
    }
  ];

  const BET_STEPS = [100, 200, 500, 1000, 2000, 5000, 10000];

  // --------------------------------------------------------------------------
  // 1B. DOM ELEMENT REFERENCES
  // --------------------------------------------------------------------------
  const el = {
    appShell: root.querySelector('#appShell'),
    playingCount: root.querySelector('#playingCount'),

    btnSound: root.querySelector('#btnSound'),
    iconSoundOn: root.querySelector('#iconSoundOn'),
    iconSoundOff: root.querySelector('#iconSoundOff'),
    btnRules: root.querySelector('#btnRules'),
    btnClose: root.querySelector('#btnClose'),

    toastBanner: root.querySelector('#toastBanner'),
    toastContent: root.querySelector('#toastContent'),

    bettingStage: root.querySelector('#bettingStage'),
    betTimerText: root.querySelector('#betTimerText'),
    betTimerPrev: root.querySelector('#betTimerPrev'),
    betTimerNext: root.querySelector('#betTimerNext'),
    circuitModeBadge: root.querySelector('#circuitModeBadge'),
    circuitModeIcon: root.querySelector('#circuitModeIcon'),
    circuitModeText: root.querySelector('#circuitModeText'),
    betTimerWrap: root.querySelector('#betTimerWrap'),
    vehicleGrid: root.querySelector('#vehicleGrid'),

    racingStage: root.querySelector('#racingStage'),
    raceHeaderStatus: root.querySelector('#raceHeaderStatus'),
    liveRankPills: root.querySelector('#liveRankPills'),
    raceTimerText: root.querySelector('#raceTimerText'),
    webglWrapper: root.querySelector('#webglWrapper'),
    threeRaceCanvas: root.querySelector('#threeRaceCanvas'),
    floatingLabelsLayer: root.querySelector('#floatingLabelsLayer'),
    raceRacerLegend: root.querySelector('#raceRacerLegend'),

    resultOverlay: root.querySelector('#resultOverlay'),
    winnerBannerPill: root.querySelector('#winnerBannerPill'),
    winnerVehicleImage: root.querySelector('#winnerVehicleImage'),
    winnerResultCard: root.querySelector('.winner-result-card'),
    resultDetails: root.querySelector('#resultDetails'),
    resultMainTitle: root.querySelector('#resultMainTitle'),
    resultSubTitle: root.querySelector('#resultSubTitle'),
    resultWinnerLine: root.querySelector('#resultWinnerLine'),
    resultPayoutLine: root.querySelector('#resultPayoutLine'),

    lastWinDisplay: root.querySelector('#lastWinDisplay'),
    balanceDisplay: root.querySelector('#balanceDisplay'),
    btnTopUp: root.querySelector('#btnTopUp'),
    btnDecreaseBet: root.querySelector('#btnDecreaseBet'),
    betAmountDisplay: root.querySelector('#betAmountDisplay'),
    btnIncreaseBet: root.querySelector('#btnIncreaseBet'),
    btnBetNow: root.querySelector('#btnBetNow'),
    footerHintText: root.querySelector('#footerHintText'),

    rulesModal: root.querySelector('#rulesModal'),
    btnCloseModal: root.querySelector('#btnCloseModal'),
    menuHistoryTab: root.querySelector('#menuHistoryTab'),
    menuInfoTab: root.querySelector('#menuInfoTab'),
    menuPanelTitle: root.querySelector('#menuPanelTitle'),
    menuPanelSubtitle: root.querySelector('#menuPanelSubtitle'),
    menuPanelContent: root.querySelector('#menuPanelContent')
  };

  // --------------------------------------------------------------------------
  // 2. GAME STATE (INCLUDES ROLLING 1-BY-1 SHUFFLE WINDOW OF 4 VEHICLES)
  // --------------------------------------------------------------------------
  const state = {
    phase: 'BETTING', // 'BETTING' | 'RACING' | 'RESULT'
    roundNumber: 250,
    shuffleCursor: 0, // Advances by 1 each round so 1 oldest drops & 1 new enters
    isNightMode: false, // Alternates Day / Night circuit every round
    betTimer: 30,
    raceDuration: 8.5,
    raceElapsed: 0,
    resultTimer: 4.5,

    balance: 10000,
    lastWin: 0,
    lastWinVehicle: '',
    betStepIndex: 4, // Default 2,000 diamonds matching mockup
    selectedVehicleId: 'bike',
    activeBets: [], // one independent stake per active vehicle

    soundEnabled: readSoundEnabled(),
    recentWinners: ['S', 'J', 'C', 'B', 'F'],
    transactions: [],

    racers: [],
    winnerVehicle: null,
    cardSnapshots: {}, // Stores high-res 3D turntable snapshots for the 8 showcase vehicles
    liveLineup: null,
    livePool: {},
    livePlan: null,
    liveRoundId: null,
    liveServerOffset: 0,
    liveServerTime: null,
    liveTrackEnabled: true,
    liveCanBet: true,
    liveAllowedBets: [100, 200, 500, 1000, 2000, 5000, 10000],
    liveMaxBets: 4,
    liveBettingSeconds: 30,
    placingBet: false
  };

  const liveMode = Boolean(live);

  function applyCatalogFromSnapshot(snapshot) {
    const options = snapshot.game?.options || [];
    options.forEach((option) => {
      const hugId = hugIdFromKey(option.key, option.hugId);
      const vehicle = VEHICLES.find((item) => item.id === hugId);
      if (!vehicle) return;
      vehicle.key = option.key;
      vehicle.name = option.name || vehicle.name;
      vehicle.subtitle = option.subtitle || vehicle.subtitle;
      vehicle.multiplier = Number(option.multiplier) || vehicle.multiplier;
      vehicle.weight = Number(option.weight) || vehicle.weight;
      vehicle.bodyType = engineBodyType(option.bodyType, hugId);
      if (option.color) vehicle.cssColor = option.color;
      vehicle.imageSrc = resolveVehicleArt(option);
    });
    state.liveAllowedBets = Array.isArray(snapshot.game?.allowedBets) && snapshot.game.allowedBets.length
      ? snapshot.game.allowedBets
      : BET_STEPS;
    state.liveMaxBets = snapshot.game?.maxBetsPerRound || 4;
    state.liveBettingSeconds = snapshot.game?.bettingSeconds || 30;
    if (state.betStepIndex >= state.liveAllowedBets.length) {
      const defaultIndex = state.liveAllowedBets.indexOf(snapshot.game?.defaultBet);
      state.betStepIndex = defaultIndex >= 0 ? defaultIndex : Math.max(0, state.liveAllowedBets.length - 1);
    }
  }

  function currentBetSteps() {
    return liveMode ? state.liveAllowedBets : BET_STEPS;
  }

  /**
   * Returns the active 4 vehicles for the current round using a rolling 1-by-1
   * sliding window across the 8-vehicle pool (3 retained + 1 newly added per round).
   */
  function getActiveFourVehicles() {
    if (liveMode && Array.isArray(state.liveLineup) && state.liveLineup.length) {
      return state.liveLineup
        .map((key) => VEHICLES.find((vehicle) => vehicle.id === hugIdFromKey(key) || vehicle.key === key))
        .filter(Boolean);
    }
    const list = [];
    for (let i = 0; i < 4; i++) {
      const idx = (state.shuffleCursor + i) % VEHICLES.length;
      list.push(VEHICLES[idx]);
    }
    return list;
  }

  function getNewlyEnteredVehicleId() {
    const newestIdx = (state.shuffleCursor + 3) % VEHICLES.length;
    return VEHICLES[newestIdx].id;
  }

  // --------------------------------------------------------------------------
  // 3. WEB AUDIO API SOUND EFFECTS
  // --------------------------------------------------------------------------
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.master = null;
    }

    init() {
      if (!this.ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
          this.ctx = new AudioContext();
          this.master = this.ctx.createGain();
          this.master.gain.value = state.soundEnabled ? 1 : 0;
          this.master.connect(this.ctx.destination);
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      this.applyMute();
    }

    applyMute() {
      if (!this.ctx || !this.master) return;
      this.master.gain.setValueAtTime(state.soundEnabled ? 1 : 0, this.ctx.currentTime);
    }

    playTone(freq, type = 'sine', duration = 0.12, vol = 0.12, delay = 0) {
      if (!state.soundEnabled) return;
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

    click() {
      this.playTone(640, 'triangle', 0.06, 0.08);
    }

    betPlaced() {
      this.playTone(523.25, 'sine', 0.1, 0.14, 0);
      this.playTone(659.25, 'sine', 0.14, 0.14, 0.07);
    }

    tick(urgent = false) {
      this.playTone(urgent ? 880 : 440, 'sine', 0.07, urgent ? 0.12 : 0.05);
    }

    raceStart() {
      this.playTone(180, 'sawtooth', 0.25, 0.11, 0);
      this.playTone(280, 'sawtooth', 0.35, 0.12, 0.12);
      this.playTone(587.33, 'triangle', 0.42, 0.15, 0.25);
    }

    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
        this.playTone(n, 'triangle', 0.28, 0.16, idx * 0.09);
      });
    }

    lose() {
      this.playTone(311.13, 'sawtooth', 0.25, 0.1, 0);
      this.playTone(233.08, 'sawtooth', 0.35, 0.1, 0.18);
    }

    // Quiet layered engine identities for the four vehicles on the track.
    startVehicleMix(racers = []) {
      this.stopVehicleMix();
      if (!racers.length) return;
      this.init();
      if (!this.ctx || !this.master) return;
      const profiles = {
        bike: [118, 'sawtooth'], supercar: [72, 'sawtooth'], sportscar: [86, 'square'],
        jeep: [58, 'triangle'], familycar: [64, 'triangle'], tractor: [42, 'square'],
        monstertruck: [48, 'sawtooth'], truck: [38, 'triangle']
      };
      this.engineNodes = [];
      const now = this.ctx.currentTime;
      racers.forEach((r, index) => {
        const [baseHz, wave] = profiles[r.vehicle.bodyType] || [60, 'triangle'];
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();
        osc.type = wave;
        osc.frequency.setValueAtTime(baseHz, now);
        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(baseHz * 2.02, now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(420 + index * 65, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.012, now + 0.35);
        osc.connect(filter);
        overtone.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        osc.start(now);
        overtone.start(now);
        this.engineNodes.push({ osc, overtone, gain, baseHz, index });
      });
    }

    updateVehicleMix(progress = 0) {
      if (!this.ctx || !this.engineNodes) return;
      const now = this.ctx.currentTime;
      this.engineNodes.forEach((node) => {
        const rev = 1 + Math.max(0, Math.min(1, progress)) * 0.42 + Math.sin(now * 5 + node.index) * 0.035;
        node.osc.frequency.setTargetAtTime(node.baseHz * rev, now, 0.08);
        node.overtone.frequency.setTargetAtTime(node.baseHz * 2.02 * rev, now, 0.08);
      });
    }

    stopVehicleMix() {
      if (!this.ctx || !this.engineNodes) return;
      const now = this.ctx.currentTime;
      this.engineNodes.forEach(({ osc, overtone, gain }) => {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0.0001, now, 0.08);
        try { osc.stop(now + 0.35); overtone.stop(now + 0.35); } catch { /* already stopped */ }
      });
      this.engineNodes = [];
    }
  }

  const sfx = new SoundFX();

  // --------------------------------------------------------------------------
  // 5. EMBEDDED PROCEDURAL CANVAS LIVERIES + THREE.JS 3D PBR VEHICLE BUILDER
  //    Renders detailed 3D meshes for all 8 vehicles in the showcase grid:
  //    Bike, Super Car, Sports Car, Jeep, Family Car, Tractor, Monster Truck, Truck
  // --------------------------------------------------------------------------
  function createWheelMesh(radius, width, rimColor = 0xdbeafe, lugged = false) {
    const wheelGroup = new THREE.Group();
    const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 32);
    tireGeo.rotateX(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.78,
      metalness: 0.16
    });
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    wheelGroup.add(tire);

    if (lugged) {
      const lugMat = new THREE.MeshStandardMaterial({
        color: 0x1f2937,
        roughness: 0.85,
        metalness: 0.1
      });
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        const lug = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.24, radius * 0.14, width + 0.05), lugMat);
        lug.position.set(Math.cos(ang) * radius * 0.96, Math.sin(ang) * radius * 0.96, 0);
        lug.rotation.z = ang;
        wheelGroup.add(lug);
      }
    }

    const rimGeo = new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.04, 24);
    rimGeo.rotateX(Math.PI / 2);
    const rimMat = new THREE.MeshStandardMaterial({
      color: rimColor,
      roughness: 0.25,
      metalness: 0.82
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    wheelGroup.add(rim);

    const hubMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.2, metalness: 0.92 });
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.13, radius * 0.13, width + 0.055, 20), hubMat);
    hub.rotation.x = Math.PI / 2;
    wheelGroup.add(hub);

    const sidewallMat = new THREE.MeshStandardMaterial({ color: 0x030712, roughness: 0.92, metalness: 0.02 });
    [-1, 1].forEach((side) => {
      const sidewall = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.72, Math.max(0.018, radius * 0.035), 6, 28), sidewallMat);
      sidewall.position.z = side * (width * 0.51);
      wheelGroup.add(sidewall);
    });

    return wheelGroup;
  }

  function createFlameDecalTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#2563eb';
    g.fillRect(0, 0, c.width, c.height);

    // Orange/Gold flame streaks
    g.fillStyle = '#f97316';
    g.beginPath();
    g.moveTo(0, 95);
    g.quadraticCurveTo(75, 25, 155, 78);
    g.quadraticCurveTo(205, 35, 256, 86);
    g.lineTo(256, 128);
    g.lineTo(0, 128);
    g.closePath();
    g.fill();

    g.fillStyle = '#facc15';
    g.beginPath();
    g.moveTo(10, 108);
    g.quadraticCurveTo(85, 58, 165, 96);
    g.quadraticCurveTo(212, 68, 250, 104);
    g.lineTo(250, 128);
    g.lineTo(10, 128);
    g.closePath();
    g.fill();

    return new THREE.CanvasTexture(c);
  }

  function createCargoTrailerTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 192;
    const g = c.getContext('2d');
    g.fillStyle = '#eab308';
    g.fillRect(0, 0, c.width, c.height);

    // Vertical corrugation ribs on cargo container
    g.fillStyle = 'rgba(133, 77, 14, 0.22)';
    for (let x = 14; x < c.width - 14; x += 22) {
      g.fillRect(x, 12, 8, c.height - 24);
    }

    g.strokeStyle = '#ca8a04';
    g.lineWidth = 8;
    g.strokeRect(4, 4, c.width - 8, c.height - 8);

    return new THREE.CanvasTexture(c);
  }

  /**
   * Builds a detailed 3D vehicle with its local FRONT pointing toward -X.
   * The race lineup rotates each vehicle 180 degrees so its nose points +X,
   * matching the Left-to-Right start-to-finish movement.
   */
  function build3DVehicleMesh(v) {
    const root = new THREE.Group();
    const wheels = [];

    const paintMat = new THREE.MeshPhysicalMaterial({
      color: v.colorHex,
      roughness: v.bodyType === 'familycar' || v.bodyType === 'truck' ? 0.27 : 0.16,
      metalness: v.bodyType === 'tractor' || v.bodyType === 'familycar' ? 0.42 : 0.68,
      envMapIntensity: 1.2,
      clearcoat: 0.82,
      clearcoatRoughness: 0.18
    });
    const darkAccentMat = new THREE.MeshStandardMaterial({
      color: v.accentHex,
      roughness: 0.45,
      metalness: 0.45
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0b132b,
      roughness: 0.14,
      metalness: 0.72
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.18,
      metalness: 0.9
    });
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff1e42 });

    if (v.bodyType === 'bike') {
      // 1. Red Sport Motorcycle with Dual Front Lamps, Fairing & Twin Exhausts
      const wFront = createWheelMesh(0.46, 0.24, v.rimHex);
      wFront.position.set(-1.18, 0.46, 0);
      const wRear = createWheelMesh(0.48, 0.3, v.rimHex);
      wRear.position.set(1.15, 0.48, 0);
      root.add(wFront, wRear);
      wheels.push(wFront, wRear);

      const fairing = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.56, 0.58), paintMat);
      fairing.position.set(-0.04, 0.78, 0);
      fairing.rotation.z = 0.1;
      fairing.castShadow = true;
      root.add(fairing);

      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 0.5), paintMat);
      nose.position.set(-0.98, 0.92, 0);
      nose.rotation.z = 0.36;
      root.add(nose);

      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.28, 0.42), glassMat);
      visor.position.set(-0.86, 1.15, 0);
      visor.rotation.z = 0.54;
      root.add(visor);

      // Twin Exhaust Pipes
      [-0.3, 0.3].forEach((zPipe) => {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.92, 10), chromeMat);
        pipe.rotation.z = Math.PI / 2 - 0.18;
        pipe.position.set(0.88, 0.52, zPipe);
        root.add(pipe);
      });

      // Rider Torso & Red Helmet
      const riderBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.44, 0.52), darkAccentMat);
      riderBody.position.set(0.15, 1.24, 0);
      riderBody.rotation.z = 0.28;
      riderBody.castShadow = true;
      root.add(riderBody);

      const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), paintMat);
      helmet.position.set(-0.35, 1.52, 0);
      helmet.castShadow = true;
      root.add(helmet);

      [-0.14, 0.14].forEach((zLamp) => {
        const hl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), headlightMat);
        hl.position.set(-1.34, 0.88, zLamp);
        root.add(hl);
      });
    } else if (v.bodyType === 'supercar') {
      // 2. Orange Exotic Super Car with Sharp Aero Nose, Rear Diffuser & Wing
      [
        [-1.28, 0.4, -0.88],
        [-1.28, 0.4, 0.88],
        [1.28, 0.42, -0.9],
        [1.28, 0.42, 0.9]
      ].forEach(([wx, wy, wz]) => {
        const w = createWheelMesh(wy, 0.34, v.rimHex);
        w.position.set(wx, wy, wz);
        root.add(w);
        wheels.push(w);
      });

      const body = new THREE.Mesh(new THREE.BoxGeometry(3.82, 0.48, 1.72), paintMat);
      body.position.set(0, 0.58, 0);
      body.castShadow = true;
      root.add(body);

      // Sharp Wedge Front Nose
      const wedge = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.24, 1.62), paintMat);
      wedge.position.set(-1.32, 0.54, 0);
      wedge.rotation.z = 0.18;
      root.add(wedge);

      // Low Slung Canopy
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 1.38), glassMat);
      cabin.position.set(0.05, 0.98, 0);
      cabin.castShadow = true;
      root.add(cabin);

      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.07, 1.28), paintMat);
      roof.position.set(0.1, 1.2, 0);
      root.add(roof);

      // Rear Aero Wing & Diffuser
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 1.78), darkAccentMat);
      wing.position.set(1.72, 1.06, 0);
      root.add(wing);

      [-0.6, 0.6].forEach((zStrut) => {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.08), darkAccentMat);
        strut.position.set(1.7, 0.9, zStrut);
        root.add(strut);
      });

      [-0.58, 0.58].forEach((zOff) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.36), headlightMat);
        hl.position.set(-1.92, 0.62, zOff);
        root.add(hl);

        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.42), taillightMat);
        tl.position.set(1.92, 0.66, zOff);
        root.add(tl);
      });
    } else if (v.bodyType === 'sportscar') {
      // 3. Red Sports Car with Twin Black Racing Stripes & Rear Spoiler
      [
        [-1.25, 0.42, -0.86],
        [-1.25, 0.42, 0.86],
        [1.25, 0.42, -0.86],
        [1.25, 0.42, 0.86]
      ].forEach(([wx, wy, wz]) => {
        const w = createWheelMesh(0.42, 0.32, v.rimHex);
        w.position.set(wx, wy, wz);
        root.add(w);
        wheels.push(w);
      });

      const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.68, 0.56, 1.64), paintMat);
      chassis.position.set(0, 0.64, 0);
      chassis.castShadow = true;
      root.add(chassis);

      // Twin Black Racing Stripes along Hood, Roof & Trunk
      const stripeMat = new THREE.MeshBasicMaterial({ color: v.stripeHex });
      [-0.24, 0.24].forEach((zStripe) => {
        const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(3.69, 0.03, 0.18), stripeMat);
        hoodStripe.position.set(0, 0.93, zStripe);
        root.add(hoodStripe);
      });

      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.48, 1.38), glassMat);
      cabin.position.set(0.12, 1.08, 0);
      cabin.castShadow = true;
      root.add(cabin);

      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 1.32), paintMat);
      roof.position.set(0.16, 1.33, 0);
      root.add(roof);

      const spoiler = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 1.62), darkAccentMat);
      spoiler.position.set(1.68, 1.12, 0);
      root.add(spoiler);

      [-0.54, 0.54].forEach((zOff) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.32), headlightMat);
        hl.position.set(-1.85, 0.68, zOff);
        root.add(hl);

        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.36), taillightMat);
        tl.position.set(1.85, 0.72, zOff);
        root.add(tl);
      });
    } else if (v.bodyType === 'jeep') {
      // 4. Olive Green 4x4 Jeep with Round Headlights, Grille & Rear Spare Tire
      [
        [-1.22, 0.48, -0.88],
        [-1.22, 0.48, 0.88],
        [1.22, 0.48, -0.88],
        [1.22, 0.48, 0.88]
      ].forEach(([wx, wy, wz]) => {
        const w = createWheelMesh(0.48, 0.36, v.rimHex, true);
        w.position.set(wx, wy, wz);
        root.add(w);
        wheels.push(w);
      });

      const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.68, 1.56), paintMat);
      chassis.position.set(0, 0.82, 0);
      chassis.castShadow = true;
      root.add(chassis);

      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.68, 1.44), paintMat);
      cabin.position.set(0.24, 1.46, 0);
      cabin.castShadow = true;
      root.add(cabin);

      const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 1.32), glassMat);
      windshield.position.set(-0.68, 1.44, 0);
      windshield.rotation.z = 0.16;
      root.add(windshield);

      // Dark Grille Panel
      const grille = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.96), darkAccentMat);
      grille.position.set(-1.67, 0.88, 0);
      root.add(grille);

      // Rear Spare Tire
      const spare = createWheelMesh(0.44, 0.26, v.rimHex, true);
      spare.rotation.y = Math.PI / 2;
      spare.position.set(1.76, 1.06, 0);
      root.add(spare);

      [-0.56, 0.56].forEach((zOff) => {
        const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 12), headlightMat);
        hl.rotation.z = Math.PI / 2;
        hl.position.set(-1.67, 0.88, zOff);
        root.add(hl);
      });
    } else if (v.bodyType === 'familycar') {
      // 5. White Family Car / Modern Touring MPV
      [
        [-1.26, 0.42, -0.84],
        [-1.26, 0.42, 0.84],
        [1.26, 0.42, -0.84],
        [1.26, 0.42, 0.84]
      ].forEach(([wx, wy, wz]) => {
        const w = createWheelMesh(0.42, 0.3, v.rimHex);
        w.position.set(wx, wy, wz);
        root.add(w);
        wheels.push(w);
      });

      const lower = new THREE.Mesh(new THREE.BoxGeometry(3.78, 0.64, 1.62), paintMat);
      lower.position.set(0, 0.72, 0);
      lower.castShadow = true;
      root.add(lower);

      const upperCabin = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.64, 1.46), glassMat);
      upperCabin.position.set(0.18, 1.32, 0);
      upperCabin.castShadow = true;
      root.add(upperCabin);

      const whiteRoof = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.09, 1.4), paintMat);
      whiteRoof.position.set(0.24, 1.66, 0);
      root.add(whiteRoof);

      [-0.56, 0.56].forEach((zOff) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.36), headlightMat);
        hl.position.set(-1.9, 0.76, zOff);
        root.add(hl);

        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.15, 0.38), taillightMat);
        tl.position.set(1.9, 0.82, zOff);
        root.add(tl);
      });
    } else if (v.bodyType === 'tractor') {
      // 6. Green Agricultural Tractor with Huge Rear Lugged Tires & Yellow Rims
      const wFrontL = createWheelMesh(0.44, 0.3, v.rimHex, true);
      wFrontL.position.set(-1.35, 0.44, -0.82);
      const wFrontR = createWheelMesh(0.44, 0.3, v.rimHex, true);
      wFrontR.position.set(-1.35, 0.44, 0.82);

      const wRearL = createWheelMesh(0.74, 0.48, v.rimHex, true);
      wRearL.position.set(1.05, 0.74, -0.96);
      const wRearR = createWheelMesh(0.74, 0.48, v.rimHex, true);
      wRearR.position.set(1.05, 0.74, 0.96);

      root.add(wFrontL, wFrontR, wRearL, wRearR);
      wheels.push(wFrontL, wFrontR, wRearL, wRearR);

      // Long Engine Hood
      const hood = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.76, 1.18), paintMat);
      hood.position.set(-0.45, 1.02, 0);
      hood.castShadow = true;
      root.add(hood);

      // Vertical Exhaust Stack
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.15, 10), darkAccentMat);
      stack.position.set(-0.95, 1.75, 0.42);
      root.add(stack);

      // Tractor Cab & Glass
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.05, 1.36), paintMat);
      cab.position.set(0.95, 1.56, 0);
      cab.castShadow = true;
      root.add(cab);

      const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.72, 1.4), glassMat);
      cabGlass.position.set(0.95, 1.62, 0);
      root.add(cabGlass);

      [-0.4, 0.4].forEach((zOff) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.24), headlightMat);
        hl.position.set(-1.52, 1.12, zOff);
        root.add(hl);
      });
    } else if (v.bodyType === 'monster') {
      // 7. Blue Monster Truck with Orange Flame Decals & Giant Tires
      [
        [-1.28, 0.68, -1.06],
        [-1.28, 0.68, 1.06],
        [1.28, 0.68, -1.06],
        [1.28, 0.68, 1.06]
      ].forEach(([wx, wy, wz]) => {
        const w = createWheelMesh(0.68, 0.52, v.rimHex, true);
        w.position.set(wx, wy, wz);
        root.add(w);
        wheels.push(w);
      });

      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.34, 1.1), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.3 }));
      frame.position.set(0, 0.88, 0);
      root.add(frame);

      const flameTex = createFlameDecalTexture();
      const flameMat = new THREE.MeshStandardMaterial({ map: flameTex, roughness: 0.28, metalness: 0.45 });

      const body = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.68, 1.64), flameMat);
      body.position.set(0, 1.38, 0);
      body.castShadow = true;
      root.add(body);

      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.64, 1.48), paintMat);
      cab.position.set(-0.12, 1.98, 0);
      cab.castShadow = true;
      root.add(cab);

      const glass = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.48, 1.5), glassMat);
      glass.position.set(-0.14, 1.96, 0);
      root.add(glass);
    } else if (v.bodyType === 'truck') {
      // 8. Yellow Cargo Hauler Truck (Cab + Large Yellow Container Trailer)
      const truckWheels = [
        [-1.95, 0.44, -0.92],
        [-1.95, 0.44, 0.92],
        [0.25, 0.44, -0.92],
        [0.25, 0.44, 0.92],
        [1.65, 0.44, -0.92],
        [1.65, 0.44, 0.92]
      ];
      truckWheels.forEach(([wx, wy, wz]) => {
        const w = createWheelMesh(0.44, 0.34, v.rimHex);
        w.position.set(wx, wy, wz);
        root.add(w);
        wheels.push(w);
      });

      // Yellow Cab (Front at -X)
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.48, 1.72), paintMat);
      cab.position.set(-1.75, 1.18, 0);
      cab.castShadow = true;
      root.add(cab);

      const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 1.54), glassMat);
      windshield.position.set(-2.5, 1.52, 0);
      root.add(windshield);

      // Large Yellow Cargo Trailer Box (+X side)
      const trailerTex = createCargoTrailerTexture();
      const trailerMat = new THREE.MeshStandardMaterial({ map: trailerTex, roughness: 0.45, metalness: 0.25 });
      const trailer = new THREE.Mesh(new THREE.BoxGeometry(3.25, 1.62, 1.82), trailerMat);
      trailer.position.set(0.75, 1.28, 0);
      trailer.castShadow = true;
      root.add(trailer);

      [-0.6, 0.6].forEach((zOff) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.32), headlightMat);
        hl.position.set(-2.5, 0.68, zOff);
        root.add(hl);
      });
    }

    // Selection Cyan Ring Indicator (toggled visible if user bet on this vehicle)
    const ringGeo = new THREE.RingGeometry(2.05, 2.32, 48);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38f2ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9
    });
    const selectionRing = new THREE.Mesh(ringGeo, ringMat);
    selectionRing.position.y = 0.05;
    selectionRing.visible = false;
    root.add(selectionRing);

    return { root, wheels, selectionRing, paintMat };
  }

  // --------------------------------------------------------------------------
  // 6. GENERATE HIGH-RES 3D SNAPSHOTS FOR THE 8 SHOWCASE VEHICLES AT STARTUP
  // --------------------------------------------------------------------------
  function generate3DVehicleCardSnapshots() {
    const snapWidth = 260;
    const snapHeight = 130;
    const snapRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    snapRenderer.setSize(snapWidth, snapHeight);
    snapRenderer.outputColorSpace = THREE.SRGBColorSpace;

    const snapScene = new THREE.Scene();
    const snapCamera = new THREE.PerspectiveCamera(35, snapWidth / snapHeight, 0.1, 60);
    snapCamera.position.set(-4.8, 2.55, 4.7);
    snapCamera.lookAt(0, 0.72, 0);

    const ambLight = new THREE.AmbientLight(0xffffff, 0.9);
    snapScene.add(ambLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.4);
    dirLight.position.set(-4, 9, 6);
    snapScene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0x38f2ff, 0.8);
    rimLight.position.set(5, 4, -5);
    snapScene.add(rimLight);

    VEHICLES.forEach((v) => {
      const built = build3DVehicleMesh(v);
      // Slightly scale large trucks/tractors to frame cleanly in the card preview
      if (v.bodyType === 'truck') built.root.scale.setScalar(0.76);
      else if (v.bodyType === 'monster') built.root.scale.setScalar(0.86);
      else if (v.bodyType === 'tractor') built.root.scale.setScalar(0.92);

      built.root.rotation.y = 0.22;
      snapScene.add(built.root);
      snapRenderer.render(snapScene, snapCamera);
      state.cardSnapshots[v.id] = snapRenderer.domElement.toDataURL('image/png');
      snapScene.remove(built.root);
    });

    snapRenderer.dispose();
  }

  // --------------------------------------------------------------------------
  // 7. MAIN 3D WEBGL RACE SCENE (LEFT-TO-RIGHT TRACK + DAY/NIGHT)
  // --------------------------------------------------------------------------
  let raceRenderer, raceScene, raceCamera;
  let sunLight, hemiLight, ambientLight;
  let dayGroup, nightGroup, trackScrollGroup, compactTracksideDay, compactTracksideNight;
  let finishArchGroup;
  let trackNameMesh, trackNameTexture;
  const DAY_TRACK_NAMES = ['Day Hill Track', 'Day Desert Track', 'Day Coast Track'];
  const NIGHT_TRACK_NAMES = ['Night City Track', 'Night Neon Track', 'Night Ridge Track'];
  let activeRacerMeshes = [];
  const exhaustParticles = [];
  const fireworkParticles = [];

  function createCheckeredTexture(cols = 16, rows = 4) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const g = c.getContext('2d');
    const cw = c.width / cols;
    const ch = c.height / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        g.fillStyle = (r + col) % 2 === 0 ? '#ffffff' : '#0f172a';
        g.fillRect(col * cw, r * ch, cw, ch);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createBannerTextTexture() {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 192;
    const g = c.getContext('2d');

    // Deep metallic navy background
    g.fillStyle = '#0f172a';
    g.fillRect(0, 0, c.width, c.height);

    // Top & bottom checkered trim
    const sq = 24;
    for (let x = 0; x < c.width; x += sq) {
      g.fillStyle = (x / sq) % 2 === 0 ? '#ffffff' : '#1e293b';
      g.fillRect(x, 0, sq, 22);
      g.fillRect(x, c.height - 22, sq, 22);
    }

    // Glowing Border
    g.strokeStyle = '#38f2ff';
    g.lineWidth = 6;
    g.strokeRect(6, 24, c.width - 12, c.height - 48);

    // Draw only in the visible middle of the signboard so the cropped right edge never hides it.
    g.fillStyle = '#ffffff';
    g.font = '900 64px LIGHTON, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('Finish Line', 340, c.height / 2 + 2);

    const tex = new THREE.CanvasTexture(c);
    return tex;
  }

  function pickBuiltInTrackName() {
    const names = state.isNightMode ? NIGHT_TRACK_NAMES : DAY_TRACK_NAMES;
    return names[Math.floor(Math.random() * names.length)];
  }

  function createTrackNameTexture(name) {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 384;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '900 236px LIGHTON, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.lineWidth = 24;
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.95)';
    ctx.fillStyle = state.isNightMode ? '#e0f2fe' : '#ffffff';
    ctx.strokeText(name, canvas.width / 2, canvas.height / 2 + 4);
    ctx.fillText(name, canvas.width / 2, canvas.height / 2 + 4);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function updateTrackNameOnRoad() {
    if (!trackNameMesh) return;
    const name = pickBuiltInTrackName();
    state.trackName = name;
    if (trackNameTexture) trackNameTexture.dispose();
    trackNameTexture = createTrackNameTexture(name);
    trackNameMesh.material.map = trackNameTexture;
    trackNameMesh.material.needsUpdate = true;
  }

  // Procedural track materials: generated locally so the preview has no extra asset dependency.
  function makeTrackTexture(kind = 'asphalt') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (kind === 'asphalt') {
      ctx.fillStyle = '#292e35';
      ctx.fillRect(0, 0, 512, 512);
      // Fine aggregate grain and subtle worn patches.
      for (let i = 0; i < 14500; i++) {
        const v = 34 + Math.random() * 70;
        const a = 0.08 + Math.random() * 0.22;
        ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},${a})`;
        const size = Math.random() * 2.2 + 0.35;
        ctx.fillRect(Math.random() * 512, Math.random() * 512, size, size);
      }
      for (let i = 0; i < 24; i++) {
        const x = Math.random() * 512, y = Math.random() * 512;
        const r = 12 + Math.random() * 42;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, 'rgba(8,12,18,0.16)');
        grad.addColorStop(1, 'rgba(8,12,18,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    } else {
      ctx.fillStyle = '#477a3d';
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 9000; i++) {
        const g = 75 + Math.random() * 95;
        ctx.fillStyle = `rgba(${35 + Math.random() * 35},${g},${28 + Math.random() * 32},${0.12 + Math.random() * 0.28})`;
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 3, 1 + Math.random() * 3);
      }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = Math.min(8, raceRenderer ? raceRenderer.capabilities.getMaxAnisotropy() : 4);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  function addTracksideGuardrails(group, roadLength) {
    const steel = new THREE.MeshStandardMaterial({ color: 0x9aa8b8, metalness: 0.78, roughness: 0.28 });
    const darkSteel = new THREE.MeshStandardMaterial({ color: 0x344256, metalness: 0.62, roughness: 0.42 });
    const reflective = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    [-1, 1].forEach((side) => {
      const z = side * 7.55;
      // Continuous crash barrier with two polished rails and regular support posts.
      const rail1 = new THREE.Mesh(new THREE.BoxGeometry(roadLength, 0.16, 0.22), steel);
      rail1.position.set(0, 0.86, z);
      group.add(rail1);
      const rail2 = new THREE.Mesh(new THREE.BoxGeometry(roadLength, 0.11, 0.20), darkSteel);
      rail2.position.set(0, 0.48, z);
      group.add(rail2);
      for (let x = -53; x <= 53; x += 4) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 0.18), darkSteel);
        post.position.set(x, 0.48, z);
        group.add(post);
        if (x % 8 === 0) {
          const marker = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.20, 0.035), reflective);
          marker.position.set(x, 0.93, z + side * 0.13);
          group.add(marker);
        }
      }
    });
  }

  function initThreeRaceScene() {
    raceRenderer = new THREE.WebGLRenderer({
      canvas: el.threeRaceCanvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    raceRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    raceRenderer.shadowMap.enabled = true; // soft real-time vehicle and track shadows
    raceRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
    raceRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
    raceRenderer.outputColorSpace = THREE.SRGBColorSpace;
    raceRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    raceRenderer.toneMappingExposure = 1.08;

    raceScene = new THREE.Scene();

    // 3D race camera: angled perspective with a tighter top-down view of the track.
    raceCamera = new THREE.PerspectiveCamera(42, 1, 0.1, 320);
    // Frame the complete start-to-finish section instead of zoom-following a single car.
    // The responsive framing helper recalculates distance from the viewport aspect ratio.
    raceCamera.position.set(-1.5, 30, 32);
    raceCamera.lookAt(-1.5, 1.05, -1.35);

    // Lighting
    ambientLight = new THREE.AmbientLight(0xffffff, 0.72);
    raceScene.add(ambientLight);

    hemiLight = new THREE.HemisphereLight(0xbae6fd, 0xd97706, 0.65);
    raceScene.add(hemiLight);

    sunLight = new THREE.DirectionalLight(0xfffbeb, 1.25);
    sunLight.position.set(18, 28, 16);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1536;
    sunLight.shadow.mapSize.height = 1536;
    sunLight.shadow.camera.left = -48;
    sunLight.shadow.camera.right = 48;
    sunLight.shadow.camera.top = 30;
    sunLight.shadow.camera.bottom = -30;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 90;
    sunLight.shadow.bias = -0.00035;
    sunLight.shadow.normalBias = 0.025;
    raceScene.add(sunLight);

    // ----------------------------------------------------------------------
    // 4-LANE ASPHALT HIGHWAY (Runs along X axis: -38 Start -> +38 Finish)
    // ----------------------------------------------------------------------
    const roadWidth = 11.2; // 4 lanes of 2.8 units each (z = -4.2, -1.4, +1.4, +4.2)
    const roadLength = 120;

    const roadGeo = new THREE.PlaneGeometry(roadLength, roadWidth);
    roadGeo.rotateX(-Math.PI / 2);
    const asphaltTexture = makeTrackTexture('asphalt');
    asphaltTexture.repeat.set(18, 3.2);
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0xb9c0ca,
      map: asphaltTexture,
      bumpMap: asphaltTexture,
      bumpScale: 0.055,
      roughness: 0.94,
      metalness: 0.015
    });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.receiveShadow = false;
    raceScene.add(roadMesh);

    // A layered circuit surface gives the asphalt a believable roadside transition.
    const grassTexture = makeTrackTexture('grass');
    grassTexture.repeat.set(14, 3);
    const vergeMat = new THREE.MeshStandardMaterial({ map: grassTexture, color: 0xd7e6c7, roughness: 1.0 });
    const runoffMat = new THREE.MeshStandardMaterial({ color: 0x59616c, roughness: 0.92 });
    const edgeLineMat = new THREE.MeshBasicMaterial({ color: 0xf4f5f6 });
    [-1, 1].forEach((side) => {
      const shoulder = new THREE.Mesh(new THREE.PlaneGeometry(roadLength, 1.15), runoffMat);
      shoulder.rotation.x = -Math.PI / 2;
      shoulder.position.set(0, 0.005, side * 6.15);
      raceScene.add(shoulder);
      const verge = new THREE.Mesh(new THREE.PlaneGeometry(roadLength, 18), vergeMat);
      verge.rotation.x = -Math.PI / 2;
      verge.position.set(0, -0.025, side * 17.0);
      raceScene.add(verge);
      const edgeLine = new THREE.Mesh(new THREE.BoxGeometry(roadLength, 0.035, 0.13), edgeLineMat);
      edgeLine.position.set(0, 0.035, side * 5.52);
      raceScene.add(edgeLine);
    });
    addTracksideGuardrails(raceScene, roadLength);

    // Compact, realistic trackside dressing inspired by the supplied day/night reference.
    // These details stay close to the road so the race viewport does not gain tall scenery.
    compactTracksideDay = new THREE.Group();
    compactTracksideNight = new THREE.Group();
    raceScene.add(compactTracksideDay, compactTracksideNight);
    const fenceMetal = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.72, roughness: 0.38 });
    const fenceMeshMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.38, roughness: 0.7, wireframe: true, transparent: true, opacity: 0.55 });
    const dayFenceAccent = new THREE.MeshStandardMaterial({ color: 0x78936a, roughness: 0.9 });
    const nightFenceAccent = new THREE.MeshStandardMaterial({ color: 0x24345c, roughness: 0.75, metalness: 0.25 });
    [-1, 1].forEach((side) => {
      const z = side * 9.0;
      // Low mesh fence and a narrow service verge; no grandstands or large background slabs.
      const fenceRail = new THREE.Mesh(new THREE.BoxGeometry(116, 0.10, 0.12), fenceMetal);
      fenceRail.position.set(0, 1.55, z);
      compactTracksideDay.add(fenceRail);
      const lowerRail = new THREE.Mesh(new THREE.BoxGeometry(116, 0.08, 0.10), fenceMetal);
      lowerRail.position.set(0, 0.92, z);
      compactTracksideDay.add(lowerRail);
      const meshPanel = new THREE.Mesh(new THREE.BoxGeometry(116, 0.62, 0.035), fenceMeshMat);
      meshPanel.position.set(0, 1.23, z);
      compactTracksideDay.add(meshPanel);
      const nightFenceRail = fenceRail.clone();
      nightFenceRail.material = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.78, roughness: 0.34, emissive: 0x101a35 });
      compactTracksideNight.add(nightFenceRail);
      const nightLowerRail = lowerRail.clone();
      nightLowerRail.material = nightFenceRail.material;
      compactTracksideNight.add(nightLowerRail);
      const nightMeshPanel = meshPanel.clone();
      nightMeshPanel.material = new THREE.MeshStandardMaterial({ color: 0x52627d, metalness: 0.45, roughness: 0.68, wireframe: true, transparent: true, opacity: 0.48, emissive: 0x101a35 });
      compactTracksideNight.add(nightMeshPanel);
      for (let x = -56; x <= 56; x += 4) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.0, 0.12), fenceMetal);
        post.position.set(x, 1.18, z);
        compactTracksideDay.add(post);
        const nightPost = post.clone();
        nightPost.material = nightFenceRail.material;
        compactTracksideNight.add(nightPost);
      }
      const dayStrip = new THREE.Mesh(new THREE.BoxGeometry(116, 0.16, 0.18), dayFenceAccent);
      dayStrip.position.set(0, 0.72, z + side * 0.22);
      compactTracksideDay.add(dayStrip);
      const nightStrip = new THREE.Mesh(new THREE.BoxGeometry(116, 0.18, 0.18), nightFenceAccent);
      nightStrip.position.copy(dayStrip.position);
      compactTracksideNight.add(nightStrip);
    });
    // Low-profile lamp posts with warm pools of light for the night circuit.
    const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.72, roughness: 0.32 });
    const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xffedbd });
    [-42, -14, 14, 42].forEach((x) => {
      [-1, 1].forEach((side) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 3.4, 8), lampPoleMat);
        pole.position.set(x, 2.65, side * 10.1);
        compactTracksideDay.add(pole);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.08), lampPoleMat);
        arm.position.set(x + (side * 0.32), 4.3, side * 10.1);
        compactTracksideDay.add(arm);
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 0.48), lampGlowMat);
        lamp.position.set(x + (side * 0.58), 4.22, side * 10.1);
        compactTracksideDay.add(lamp);
        const nightLamp = lamp.clone();
        nightLamp.material = new THREE.MeshBasicMaterial({ color: 0xffe6a3 });
        compactTracksideNight.add(nightLamp);
        const nightPole = pole.clone();
        compactTracksideNight.add(nightPole);
        const glow = new THREE.PointLight(0xffdca0, 1.05, 13, 2);
        glow.position.set(x + (side * 0.58), 4.0, side * 9.4);
        compactTracksideNight.add(glow);
      });
    });

    // Scrolling Dashed Lane Dividers & Red/White Rumble Curbs
    trackScrollGroup = new THREE.Group();
    raceScene.add(trackScrollGroup);

    const dashMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const redCurbMat = new THREE.MeshStandardMaterial({ color: 0xd83c43, roughness: 0.72 });
    const whiteCurbMat = new THREE.MeshStandardMaterial({ color: 0xe8edf2, roughness: 0.72 });

    for (let x = -56; x <= 56; x += 4) {
      // 3 Dashed Lane Lines separating the 4 lanes
      [-2.8, 0, 2.8].forEach((zLane) => {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.16), dashMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(x, 0.02, zLane);
        trackScrollGroup.add(dash);
      });

      // Red & White Curbs along both sides (z = -5.9 and z = +5.9)
      const isRed = Math.abs(Math.floor(x / 4)) % 2 === 0;
      const curbMat = isRed ? redCurbMat : whiteCurbMat;
      [-5.9, 5.9].forEach((zCurb) => {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.22, 0.65), curbMat);
        curb.position.set(x, 0.11, zCurb);
        curb.receiveShadow = false;
        trackScrollGroup.add(curb);
      });
    }

    // ----------------------------------------------------------------------
    // TRACKSIDE STADIUM: spectator stands, safety barriers and floodlights
    // ----------------------------------------------------------------------
    const stadiumGroup = new THREE.Group();
    raceScene.add(stadiumGroup);
    const barrierMat = new THREE.MeshStandardMaterial({ color: 0x26364f, roughness: 0.62, metalness: 0.25 });
    const railGlowMat = new THREE.MeshBasicMaterial({ color: 0x38f2ff });
    const standBaseMat = new THREE.MeshStandardMaterial({ color: 0x202b49, roughness: 0.78 });
    const crowdPalette = [0x38f2ff, 0xfacc15, 0xf472b6, 0xa78bfa, 0xffffff, 0x22c55e];

    [-1, 1].forEach((side) => {
      const z = side * 11.2;
      const stand = new THREE.Mesh(new THREE.BoxGeometry(104, 3.2, 5.4), standBaseMat);
      stand.position.set(0, 1.55, z);
      stadiumGroup.add(stand);
      // stepped seating tiers
      for (let tier = 0; tier < 3; tier++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(104, 0.34, 1.25), barrierMat);
        step.position.set(0, 0.65 + tier * 0.78, side * (9.9 + tier * 1.45));
        stadiumGroup.add(step);
      }
      // colorful spectator silhouettes, arranged as small crowd clusters
      for (let i = 0; i < 92; i++) {
        const x = -49 + (i % 46) * 2.15;
        const row = Math.floor(i / 46);
        const person = new THREE.Mesh(
          new THREE.BoxGeometry(0.34, 0.42 + (i % 3) * 0.08, 0.28),
          new THREE.MeshBasicMaterial({ color: crowdPalette[i % crowdPalette.length] })
        );
        person.position.set(x, 1.15 + row * 0.72, side * (9.4 + row * 1.05));
        stadiumGroup.add(person);
      }
      const safetyRail = new THREE.Mesh(new THREE.BoxGeometry(112, 0.42, 0.22), barrierMat);
      safetyRail.position.set(0, 0.62, side * 7.35);
      stadiumGroup.add(safetyRail);
      const lightStrip = new THREE.Mesh(new THREE.BoxGeometry(112, 0.10, 0.18), railGlowMat);
      lightStrip.position.set(0, 0.92, side * 7.35);
      stadiumGroup.add(lightStrip);
    });

    // Foreground / near-side stadium detail: visible below the track in mobile framing.
    // A continuous low grandstand, animated-looking LED panels and crowd rows balance the far side.
    const nearStandMat = new THREE.MeshStandardMaterial({ color: 0x29365b, roughness: 0.72, metalness: 0.12 });
    const nearLedColors = [0x22d3ee, 0xfacc15, 0xf472b6, 0x8b5cf6];
    const nearStand = new THREE.Mesh(new THREE.BoxGeometry(108, 2.15, 4.6), nearStandMat);
    nearStand.position.set(0, 1.05, 16.2);
    stadiumGroup.add(nearStand);
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 52; i++) {
        const person = new THREE.Mesh(
          new THREE.BoxGeometry(0.30, 0.42 + (i % 2) * 0.08, 0.26),
          new THREE.MeshBasicMaterial({ color: crowdPalette[(i + row * 2) % crowdPalette.length] })
        );
        person.position.set(-51 + i * 2.0, 2.25 + row * 0.58, 14.5 + row * 0.85);
        stadiumGroup.add(person);
      }
    }
    for (let i = 0; i < 9; i++) {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(10.8, 0.72, 0.22),
        new THREE.MeshBasicMaterial({ color: nearLedColors[i % nearLedColors.length] })
      );
      panel.position.set(-48 + i * 12, 0.72, 13.8);
      stadiumGroup.add(panel);
    }
    const nearTopRail = new THREE.Mesh(new THREE.BoxGeometry(112, 0.18, 0.24), railGlowMat);
    nearTopRail.position.set(0, 2.0, 14.6);
    stadiumGroup.add(nearTopRail);

    // Tall stadium floodlight poles outside the barriers
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.72, roughness: 0.32 });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xfff4c2 });
    [-42, -14, 14, 42].forEach((x) => {
      [-1, 1].forEach((side) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 9.5, 8), poleMat);
        pole.position.set(x, 4.75, side * 14.8);
        stadiumGroup.add(pole);
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.48, 0.65), lampMat);
        lamp.position.set(x, 9.45, side * 14.8);
        stadiumGroup.add(lamp);
      });
    });

    // White start line stays 1.8 x roadWidth. START letters sit inside it, evenly spaced.
    const startLineCanvas = document.createElement('canvas');
    startLineCanvas.width = 256;
    startLineCanvas.height = 1600;
    const startLineCtx = startLineCanvas.getContext('2d');
    startLineCtx.fillStyle = '#ffffff';
    startLineCtx.fillRect(0, 0, startLineCanvas.width, startLineCanvas.height);
    const startLetters = ['S', 'T', 'A', 'R', 'T'];
    const startSlot = startLineCanvas.height / startLetters.length;
    startLineCtx.fillStyle = '#0f172a';
    startLineCtx.font = 'bold 148px sans-serif';
    startLineCtx.textAlign = 'center';
    startLineCtx.textBaseline = 'middle';
    startLetters.forEach((letter, index) => {
      const y = startSlot * (index + 0.5);
      startLineCtx.save();
      startLineCtx.translate(startLineCanvas.width / 2, y);
      startLineCtx.rotate(-Math.PI / 2);
      startLineCtx.fillText(letter, 0, 0);
      startLineCtx.restore();
    });
    const startTex = new THREE.CanvasTexture(startLineCanvas);
    startTex.colorSpace = THREE.SRGBColorSpace;
    startTex.anisotropy = 4;
    const startStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(1.8, roadWidth),
      new THREE.MeshBasicMaterial({ map: startTex })
    );
    startStrip.rotation.x = -Math.PI / 2;
    startStrip.position.set(-16.5, 0.03, 0);
    raceScene.add(startStrip);

    // Checkered Finish Strip on the Road at x = +18
    const finishTex = createCheckeredTexture(4, 16);
    const finishStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, roadWidth),
      new THREE.MeshBasicMaterial({ map: finishTex })
    );
    finishStrip.rotation.x = -Math.PI / 2;
    finishStrip.position.set(18, 0.03, 0);
    raceScene.add(finishStrip);

    trackNameTexture = createTrackNameTexture(state.isNightMode ? NIGHT_TRACK_NAMES[0] : DAY_TRACK_NAMES[0]);
    trackNameMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(28, 3.8),
      new THREE.MeshBasicMaterial({ map: trackNameTexture, transparent: true, depthWrite: false })
    );
    trackNameMesh.rotation.x = -Math.PI / 2;
    // Sit higher on the far green verge, above the fence, so the name stays clear of the track.
    trackNameMesh.position.set(0.4, 0.08, -12.8);
    raceScene.add(trackNameMesh);

    // ----------------------------------------------------------------------
    // OVERHEAD 3D TRUSS ARCH: "GATEWAY OF FINISHING LINE" (at x = +18)
    // ----------------------------------------------------------------------
    finishArchGroup = new THREE.Group();
    finishArchGroup.position.set(18, 0, 0);
    raceScene.add(finishArchGroup);

    const trussMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.35,
      metalness: 0.8
    });

    [-6.3, 6.3].forEach((zPillar) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.2, 0.55), trussMat);
      pillar.position.set(0, 3.1, zPillar);
      pillar.castShadow = true;
      finishArchGroup.add(pillar);
    });

    // Overhead Banner Signboard
    const bannerTex = createBannerTextTexture();
    const bannerBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 1.65, 13.2),
      [
        new THREE.MeshBasicMaterial({ map: bannerTex }), // +X face (facing incoming cars & camera!)
        new THREE.MeshBasicMaterial({ map: bannerTex }), // -X face
        trussMat,
        trussMat,
        trussMat,
        trussMat
      ]
    );
    bannerBox.position.set(0, 5.4, 0);
    finishArchGroup.add(bannerBox);

    // Hanging Start/Finish Signal Lights (Red, Yellow, Green, Cyan)
    const signalFrame = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.65, 3.6), new THREE.MeshBasicMaterial({ color: 0x090d16 }));
    signalFrame.position.set(0.3, 4.25, 0);
    finishArchGroup.add(signalFrame);

    [0xef4444, 0xfacc15, 0x22c55e, 0x38f2ff].forEach((col, idx) => {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 12),
        new THREE.MeshBasicMaterial({ color: col })
      );
      bulb.position.set(0.48, 4.25, -1.2 + idx * 0.8);
      finishArchGroup.add(bulb);
    });

    // ----------------------------------------------------------------------
    // DAY CIRCUIT ENVIRONMENT (Desert Sand Dunes & Trackside Barriers)
    // ----------------------------------------------------------------------
    dayGroup = new THREE.Group();
    raceScene.add(dayGroup);

    const desertGround = new THREE.Mesh(
      new THREE.PlaneGeometry(220, 220),
      new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.92 })
    );
    desertGround.rotation.x = -Math.PI / 2;
    desertGround.position.y = -0.05;
    desertGround.receiveShadow = false;
    dayGroup.add(desertGround);

    // Rolling 3D Desert Dunes in Background
    const duneMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 });
    [
      [-24, -22, 14, 5],
      [-5, -26, 18, 6.5],
      [18, -24, 15, 5.2],
      [-36, 18, 13, 4.2]
    ].forEach(([dx, dz, rad, h]) => {
      const dune = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 16), duneMat);
      dune.position.set(dx, h * 0.42, dz);
      dayGroup.add(dune);
    });

    // ----------------------------------------------------------------------
    // NIGHT CIRCUIT ENVIRONMENT (Neon Stadium, Floodlights & Grandstands)
    // ----------------------------------------------------------------------
    nightGroup = new THREE.Group();
    nightGroup.visible = false;
    raceScene.add(nightGroup);

    const nightGround = new THREE.Mesh(
      new THREE.PlaneGeometry(220, 220),
      new THREE.MeshStandardMaterial({ color: 0x0f0722, roughness: 0.85 })
    );
    nightGround.rotation.x = -Math.PI / 2;
    nightGround.position.y = -0.05;
    nightGroup.add(nightGround);

    // Glowing Neon Side Guardrails
    const cyanNeonMat = new THREE.MeshBasicMaterial({ color: 0x38f2ff });
    const magentaNeonMat = new THREE.MeshBasicMaterial({ color: 0xf472b6 });

    const railFar = new THREE.Mesh(new THREE.BoxGeometry(110, 0.25, 0.2), cyanNeonMat);
    railFar.position.set(0, 0.55, -6.5);
    nightGroup.add(railFar);

    const railNear = new THREE.Mesh(new THREE.BoxGeometry(110, 0.25, 0.2), magentaNeonMat);
    railNear.position.set(0, 0.55, 6.5);
    nightGroup.add(railNear);

    // Stadium Grandstand & Glowing Floodlight Towers
    const standMesh = new THREE.Mesh(
      new THREE.BoxGeometry(95, 5.5, 6),
      new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.6 })
    );
    standMesh.position.set(-4, 2.75, -12.5);
    nightGroup.add(standMesh);

    // Colorful Spectator Lights in Grandstand
    const crowdColors = [0x38f2ff, 0xfacc15, 0xf472b6, 0xa855f7];
    for (let i = 0; i < 45; i++) {
      const dot = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.25, 0.25),
        new THREE.MeshBasicMaterial({ color: crowdColors[i % crowdColors.length] })
      );
      dot.position.set(-38 + i * 1.7, 1.5 + (i % 4) * 0.9, -9.4);
      nightGroup.add(dot);
    }

    // Floodlight Towers
    [-26, -6, 14].forEach((tx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 11, 8), trussMat);
      pole.position.set(tx, 5.5, -10.2);
      nightGroup.add(pole);

      const lightBank = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.85, 0.4),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
      );
      lightBank.position.set(tx, 11, -9.8);
      lightBank.rotation.x = 0.35;
      nightGroup.add(lightBank);
    });

    // Compact mobile presentation: show the racing surface only.
    // Keep asphalt, lane markings, curbs, guardrails, cars and finish arch;
    // hide distant stadium/landscape scenery that wastes vertical screen space.
    stadiumGroup.visible = false;
    dayGroup.visible = false;
    nightGroup.visible = false;
    compactTracksideDay.visible = true;
    compactTracksideNight.visible = false;
    raceScene.background = new THREE.Color(0x10182a);
    raceScene.fog = null;

    // Enable physically consistent shadows for all static track pieces and vehicle meshes.
    raceScene.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = true;
      obj.receiveShadow = true;
    });
    // Keep the asphalt and scenery crisp on high-density mobile displays without excessive GPU cost.
    raceRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    applyCircuitTheme();
  }

  function applyCircuitTheme() {
    if (!raceScene) return;
    if (state.isNightMode) {
      raceScene.background = new THREE.Color(0x0b051d);
      raceScene.fog = new THREE.FogExp2(0x0b051d, 0.014);
      dayGroup.visible = false;
      nightGroup.visible = false;
      compactTracksideDay.visible = false;
      compactTracksideNight.visible = true;
      ambientLight.intensity = 0.55;
      sunLight.color.setHex(0x818cf8);
      sunLight.intensity = 0.85;
    } else {
      raceScene.background = new THREE.Color(0x7dd3fc);
      raceScene.fog = new THREE.FogExp2(0xbae6fd, 0.009);
      dayGroup.visible = false;
      nightGroup.visible = false;
      compactTracksideDay.visible = true;
      compactTracksideNight.visible = false;
      ambientLight.intensity = 0.82;
      sunLight.color.setHex(0xfffbeb);
      sunLight.intensity = 1.35;
    }
  }

  function frameFullRaceTrack() {
    if (!raceCamera) return;
    // Use the real canvas aspect ratio (including portrait mobile screens) so
    // the start, all four cars, road edges and finish arch remain in frame.
    const aspect = Math.max(0.4, raceCamera.aspect || 1);
    const trackStartX = -22.4;
    const finishX = 21.6;
    const centerX = (trackStartX + finishX) * 0.5;
    // Slightly closer framing, while keeping START, all 4 lanes, cars and the finish arch in view.
    const horizontalSpanWithMargin = 43.8;
    const verticalSpanWithMargin = 15.5;
    const halfFov = THREE.MathUtils.degToRad(raceCamera.fov * 0.5);
    const distanceForWidth = horizontalSpanWithMargin / (2 * Math.tan(halfFov) * aspect);
    const distanceForHeight = verticalSpanWithMargin / (2 * Math.tan(halfFov));
    const distance = Math.max(distanceForWidth, distanceForHeight);
    // Use a steeper, more top-down camera angle to reduce the amount of
    // foreground/background scenery in the racing viewport. Track geometry,
    // finish line, vehicle lanes and movement logic remain unchanged.
    raceCamera.position.set(centerX, distance * 0.78, distance * 0.63);
    raceCamera.lookAt(centerX, 1.05, 0);
    raceCamera.updateProjectionMatrix();
  }

  function resizeThreeViewport() {
    if (!raceRenderer || !raceCamera) return;
    const rect = el.webglWrapper.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    raceRenderer.setSize(rect.width, rect.height, false);
    raceCamera.aspect = rect.width / rect.height;
    frameFullRaceTrack();
  }

  window.addEventListener('resize', resizeThreeViewport);
  let disposed = false;

  // --------------------------------------------------------------------------
  // 8. UI RENDERING HELPERS
  // --------------------------------------------------------------------------
  function formatNumber(num) {
    return Math.floor(num).toLocaleString('en-US');
  }

  function showToast(msg, type = 'info') {
    el.toastContent.textContent = msg;
    el.toastContent.className =
      'px-4 py-2 rounded-full text-xs font-bold shadow-xl backdrop-blur-md border whitespace-nowrap ' +
      (type === 'error'
        ? 'bg-rose-950/90 border-rose-400/40 text-rose-200'
        : type === 'win'
          ? 'bg-amber-950/90 border-amber-400/50 text-amber-200'
          : 'bg-purple-950/90 border-cyan-400/40 text-cyan-200');

    el.toastBanner.classList.remove('opacity-0', '-translate-y-2');
    el.toastBanner.classList.add('opacity-100', 'translate-y-0');

    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      el.toastBanner.classList.remove('opacity-100', 'translate-y-0');
      el.toastBanner.classList.add('opacity-0', '-translate-y-2');
    }, 2200);
  }

  function renderOptionsPanel(tab = 'history') {
    const isHistory = tab === 'history';
    el.menuHistoryTab.classList.toggle('active', isHistory);
    el.menuInfoTab.classList.toggle('active', !isHistory);

    if (isHistory) {
      el.menuPanelTitle.textContent = 'Recent Winners';
      el.menuPanelSubtitle.textContent = 'Last 5 race results';
      const rows = state.recentWinners.slice(0, 5).map((entry, index) => {
        const vehicle = typeof entry === 'string'
          ? VEHICLES.find((v) => v.initial === entry)
          : VEHICLES.find((v) => v.id === entry.vehicleId || v.key === entry.winner || v.id === hugIdFromKey(entry.winner));
        if (!vehicle) return '';
        const roundText = typeof entry === 'object' && entry.round ? `ROUND #${entry.round}` : 'PREVIOUS RESULT';
        const multiplier = typeof entry === 'object' && entry.multiplier ? entry.multiplier : vehicle.multiplier;
        return `
            <div class="history-row flex items-center gap-2 px-2 py-2 mb-1.5">
              <img src="${vehicle.imageSrc || VEHICLE_ASSETS[vehicle.id] || ''}" alt="${vehicle.name}" />
              <div class="min-w-0 flex-1">
                <div class="text-[11px] font-extrabold text-white truncate">${vehicle.name}</div>
                <div class="text-[8px] text-purple-300/65">${roundText}</div>
              </div>
              <div class="text-right shrink-0">
                <div class="text-[11px] font-black text-amber-300">${Number(multiplier).toFixed(1)}x</div>
                <div class="text-[8px] text-purple-300/60">MULTIPLIER</div>
              </div>
            </div>`;
      }).join('');
      el.menuPanelContent.innerHTML = rows || '<div class="text-center text-[10px] text-purple-300/60 py-8">No race results yet.</div>';
      return;
    }

    el.menuPanelTitle.textContent = 'Game Information';
    el.menuPanelSubtitle.textContent = 'Vehicle multipliers & payout guide';
    const totalWeight = VEHICLES.reduce((sum, vehicle) => sum + vehicle.weight, 0);
    const cards = VEHICLES.map((vehicle) => {
      const chance = (vehicle.weight / totalWeight * 100).toFixed(1);
      return `
          <div class="info-row flex items-center justify-between gap-2 mb-1.5">
            <div class="min-w-0">
              <div class="text-[10px] font-extrabold text-white">${vehicle.name}</div>
              <div class="text-[8px] text-purple-300/65">Win chance ${chance}%</div>
            </div>
            <div class="text-right shrink-0">
              <div class="text-[11px] font-black text-amber-300">${vehicle.multiplier.toFixed(1)}x</div>
              <div class="text-[8px] text-cyan-200/70">💎 1,000 → 💎 ${formatNumber(1000 * vehicle.multiplier)}</div>
            </div>
          </div>`;
    }).join('');
    el.menuPanelContent.innerHTML = `
        <div class="rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-2 mb-2">
          <div class="text-[9px] font-black text-cyan-200 uppercase tracking-wider mb-1">How payout works</div>
          <p class="text-[9px] leading-relaxed text-purple-100/80">Potential payout = your bet × the vehicle multiplier. Example: 💎 1,000 on a 2.0x vehicle returns 💎 2,000 if it wins.</p>
        </div>
        <div class="text-[9px] font-black text-purple-300 uppercase tracking-wider mb-1.5">Vehicle win information</div>
        ${cards}
        <div class="rounded-xl border border-white/10 bg-white/5 p-2 mt-2">
          <div class="text-[9px] font-black text-purple-200 uppercase mb-1">Your session</div>
          <div class="flex justify-between text-[9px] text-purple-100/75"><span>Bet transactions</span><b class="text-white">${state.transactions.length}</b></div>
          <div class="flex justify-between text-[9px] text-purple-100/75 mt-1"><span>Current balance</span><b class="text-cyan-200">💎 ${formatNumber(state.balance)}</b></div>
        </div>`;
  }

  // Embedded vehicle artwork: the HTML remains self-contained and needs no asset folder.
  const VEHICLE_ASSETS = {
    bike: '/games/hug-racing/vehicles/bike.png',
    supercar: '/games/hug-racing/vehicles/supercar.png',
    sportscar: '/games/hug-racing/vehicles/sportscar.png',
    jeep: '/games/hug-racing/vehicles/jeep.png',
    familycar: '/games/hug-racing/vehicles/familycar.png',
    tractor: '/games/hug-racing/vehicles/tractor.png',
    monstertruck: '/games/hug-racing/vehicles/monstertruck.png',
    truck: '/games/hug-racing/vehicles/truck.png'
  };

  function renderVehicleGrid() {
    const activeFour = getActiveFourVehicles();
    // Keep selection valid within the currently active 4 vehicles
    if (!activeFour.length) {
      el.vehicleGrid.innerHTML = '';
      return;
    }
    if (!activeFour.some((v) => v.id === state.selectedVehicleId)) {
      state.selectedVehicleId = activeFour[0].id;
    }

    const newestId = getNewlyEnteredVehicleId();

    el.vehicleGrid.innerHTML = activeFour
      .map((v) => {
        const isSelected = state.selectedVehicleId === v.id;
        const isNewInShuffle = !liveMode && state.roundNumber > 250 && v.id === newestId;
        const snapSrc = v.imageSrc || VEHICLE_ASSETS[v.id];
        const pool = liveMode ? poolForHugId(state.livePool || {}, v.id) : null;
        const dynamicPool = liveMode ? pool.amount : v.poolBase + ((state.roundNumber * 37) % 420);
        const poolPlayers = liveMode ? pool.players : Math.max(18, Math.floor(dynamicPool / 13));

        return `
            <button
              type="button"
              data-vid="${v.id}"
              class="vehicle-card ${isSelected ? 'selected' : ''} rounded-2xl p-2.5 flex flex-col items-center justify-between text-center cursor-pointer"
            >
              <div class="w-full flex items-center justify-between gap-1">
                <span class="multiplier-badge text-[10px] px-2 py-0.5 rounded-full">
                  ${v.multiplier.toFixed(1)}x
                </span>
                ${state.activeBets.some((bet) => bet.vehicleId === v.id)
            ? `<span class="text-[8px] font-extrabold px-1 py-0.5 rounded-md bg-emerald-400/20 text-emerald-300 border border-emerald-400/35 uppercase">MINE 💎 ${formatNumber(state.activeBets.find((bet) => bet.vehicleId === v.id).amount)}</span>`
            : isNewInShuffle
              ? `<span class="text-[8px] font-extrabold px-1 py-0.5 rounded-md bg-emerald-400/20 text-emerald-300 border border-emerald-400/35 uppercase">NEW</span>`
              : `<span class="text-[8px] font-semibold text-purple-300/60">LIVE POOL</span>`
          }
              </div>

              <div class="my-1 flex items-center justify-center h-14">
                <img src="${snapSrc}" alt="${v.name}" class="max-h-14 max-w-full w-auto object-contain" />
              </div>

              <div class="w-full">
                <div class="text-xs font-extrabold text-white leading-tight">${v.name}</div>
                <div class="text-[8px] font-medium text-purple-200/65 leading-tight">${v.subtitle}</div>
                <div class="vehicle-pool-line mt-0.5 text-[8px] font-bold text-cyan-200/85 leading-tight"><span>💎 ${formatNumber(dynamicPool)}</span><span class="vehicle-pool-players"><svg class="playing-people-icon vehicle-pool-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg><span>${poolPlayers}</span></span></div>
              </div>
            </button>
          `;
      })
      .join('');

    el.vehicleGrid.querySelectorAll('[data-vid]').forEach((card) => {
      card.addEventListener('click', () => {
        if (state.phase !== 'BETTING') return;
        state.selectedVehicleId = card.dataset.vid;
        sfx.click();
        renderVehicleGrid();
      });
    });
  }


  function updateWalletAndControls() {
    el.balanceDisplay.textContent = formatNumber(state.balance);
    el.betAmountDisplay.textContent = formatNumber(currentBetSteps()[state.betStepIndex] ?? currentBetSteps()[0] ?? 0);
    el.lastWinDisplay.textContent =
      state.lastWin > 0 ? `${formatNumber(state.lastWin)} (${state.lastWinVehicle})` : '0';

    if (state.phase === 'BETTING') {
      el.btnBetNow.textContent = 'PLAY';
      el.btnBetNow.className =
        'btn-bet-active h-12 px-5 rounded-2xl font-black text-sm tracking-wider uppercase shrink-0';
      el.btnBetNow.disabled = false;
      el.btnDecreaseBet.disabled = false;
      el.btnIncreaseBet.disabled = false;
      const totalStake = state.activeBets.reduce((sum, bet) => sum + bet.amount, 0);
      el.footerHintText.textContent = state.activeBets.length
        ? `${state.activeBets.length}/4 bets • Total 💎 ${formatNumber(totalStake)} — select another vehicle to add a bet`
        : 'Select any of the 4 vehicles and tap BET NOW';
    } else {
      el.btnBetNow.textContent = 'PLAY';
      el.btnBetNow.className =
        'btn-bet-disabled h-12 px-5 rounded-2xl font-black text-sm tracking-wider uppercase shrink-0';
      el.btnBetNow.disabled = true;
      el.btnDecreaseBet.disabled = true;
      el.btnIncreaseBet.disabled = true;
      el.footerHintText.textContent =
        state.phase === 'RACING'
          ? 'Race in progress — Betting closed until next round'
          : 'Preparing next round...';
    }
  }

  // --------------------------------------------------------------------------
  // 9. RACE LINEUP & 3D MESH SPAWNING (RACES THE ACTIVE 4 SHUFFLED VEHICLES)
  // --------------------------------------------------------------------------
  function pickWeightedWinner(fourRacers) {
    const totalWeight = fourRacers.reduce((sum, r) => sum + r.vehicle.weight, 0);
    let rand = Math.random() * totalWeight;
    for (const r of fourRacers) {
      if (rand < r.vehicle.weight) return r;
      rand -= r.vehicle.weight;
    }
    return fourRacers[0];
  }

  function setup3DRaceLineup() {
    // Clear previous 3D racer meshes
    activeRacerMeshes.forEach((m) => raceScene.remove(m.meshData.root));
    activeRacerMeshes = [];
    el.floatingLabelsLayer.innerHTML = '';

    // Use the exact 4 vehicles currently active in this round's shuffle
    const lineup = getActiveFourVehicles();
    const laneZCoords = [-4.2, -1.4, 1.4, 4.2];

    state.racers = lineup.map((v, idx) => {
      const meshData = build3DVehicleMesh(v);
      const vehicleScale = v.bodyType === 'truck' ? 0.62 : v.bodyType === 'monster' ? 0.66 : v.bodyType === 'tractor' ? 0.70 : v.bodyType === 'bike' ? 0.76 : 0.68;
      meshData.root.scale.setScalar(vehicleScale);

      const isUserPick = state.activeBets.some((bet) => bet.vehicleId === v.id);
      meshData.selectionRing.visible = isUserPick;

      // All vehicle models are authored facing -X; rotate them 180 degrees
      // so their front/nose points toward the +X finish line on the RIGHT.
      meshData.root.rotation.y = Math.PI;

      // Start on the LEFT and race toward the RIGHT-side finish line.
      meshData.root.position.set(-15, 0, laneZCoords[idx]);
      meshData.root.traverse((obj) => {
        if (obj.isMesh) obj.castShadow = false;
      });
      raceScene.add(meshData.root);

      // Create floating 2D screen label element if user pick or winner
      const labelEl = document.createElement('div');
      labelEl.className =
        'absolute -translate-x-1/2 -translate-y-full px-2 py-0.5 rounded-full text-[10px] font-extrabold whitespace-nowrap shadow-lg transition-opacity duration-200 hidden';
      el.floatingLabelsLayer.appendChild(labelEl);

      const racerObj = {
        lane: idx,
        laneZ: laneZCoords[idx],
        vehicle: v,
        meshData,
        labelEl,
        progress: 0, // 0 -> 1
        boost1: 0.25 + Math.random() * 0.25,
        boost2: 0.6 + Math.random() * 0.22,
        paceVariance: (Math.random() - 0.5) * 0.08,
        wobble: Math.random() * Math.PI * 2,
        isWinner: false
      };

      activeRacerMeshes.push(racerObj);
      return racerObj;
    });

    if (!liveMode) {
      const winnerRacer = pickWeightedWinner(state.racers);
      winnerRacer.isWinner = true;
      state.winnerVehicle = winnerRacer.vehicle;
    } else if (state.winnerVehicle) {
      const winnerRacer = state.racers.find((racer) => racer.vehicle.id === state.winnerVehicle.id);
      if (winnerRacer) winnerRacer.isWinner = true;
    }

    // Bottom legend pills
    el.raceRacerLegend.innerHTML = state.racers
      .map((r) => {
        const isUserPick = state.activeBets.some((bet) => bet.vehicleId === r.vehicle.id);
        return `
            <div class="px-2 py-1 rounded-lg backdrop-blur-md text-[10px] font-bold flex items-center gap-1 border ${isUserPick
            ? 'bg-cyan-950/85 border-cyan-400 text-cyan-200 shadow-[0_0_10px_rgba(56,242,255,0.4)]'
            : 'bg-slate-950/75 border-white/15 text-white/90'
          }">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${r.vehicle.cssColor}"></span>
              <span class="truncate max-w-[58px]">${r.vehicle.name}</span>
            </div>
          `;
      })
      .join('');
  }

  // --------------------------------------------------------------------------
  // 10. 3D PARTICLES (EXHAUST DUST & CELEBRATORY FIREWORKS)
  // --------------------------------------------------------------------------
  const dustGeo = new THREE.SphereGeometry(0.16, 6, 6);
  function spawnDust3D(x, y, z) {
    const mat = new THREE.MeshBasicMaterial({
      color: state.isNightMode ? 0x38f2ff : 0xfde68a,
      transparent: true,
      opacity: 0.55
    });
    const p = new THREE.Mesh(dustGeo, mat);
    // Vehicles face +X (right), so exhaust must spawn behind them on -X (left).
    p.position.set(x - 1.8, y + 0.2, z + (Math.random() - 0.5) * 0.4);
    raceScene.add(p);
    exhaustParticles.push({
      mesh: p,
      // Drift backward relative to the car, away from its front/nose.
      vx: -(4 + Math.random() * 3),
      vy: 0.8 + Math.random() * 1.2,
      life: 1.0
    });
  }

  function spawn3DFireworks() {
    const colors = [0xfcd34d, 0x38f2ff, 0xf472b6, 0x4ade80, 0xf97316];
    for (let burst = 0; burst < 4; burst++) {
      const bx = -14 - Math.random() * 10;
      const by = 6.5 + Math.random() * 3.5;
      const bz = -6 + Math.random() * 12;
      const col = colors[burst % colors.length];

      for (let i = 0; i < 24; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1 });
        const spark = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), mat);
        spark.position.set(bx, by, bz);
        raceScene.add(spark);

        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const spd = 3 + Math.random() * 5;
        fireworkParticles.push({
          mesh: spark,
          vx: Math.sin(phi) * Math.cos(theta) * spd,
          vy: Math.cos(phi) * spd,
          vz: Math.sin(phi) * Math.sin(theta) * spd,
          life: 1.4 + Math.random() * 0.5
        });
      }
    }
  }

  // --------------------------------------------------------------------------
  // 11. GAME STATE TRANSITIONS & MAIN LOOP
  // --------------------------------------------------------------------------
  function updateBetCountdown(value, animate = true) {
    const current = Math.max(0, Number(value) || 0);
    el.betTimerText.textContent = current;
    el.betTimerPrev.textContent = current > 0 ? current - 1 : '—';
    el.betTimerNext.textContent = current < (liveMode ? state.liveBettingSeconds : 30) ? current + 1 : '—';
    if (animate) {
      el.betTimerWrap.classList.remove('is-changing');
      void el.betTimerWrap.offsetWidth;
      el.betTimerWrap.classList.add('is-changing');
    }
  }

  function updateCircuitModeBadge() {
    const night = !!state.isNightMode;
    el.circuitModeText.textContent = night ? 'NIGHT' : 'DAY';
    el.circuitModeIcon.textContent = night ? '☾' : '☀';
    el.circuitModeBadge.className = night
      ? 'mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-extrabold tracking-wider border border-indigo-300/30 bg-indigo-300/10 text-indigo-200'
      : 'mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-extrabold tracking-wider border border-amber-300/30 bg-amber-300/10 text-amber-200';
  }

  function enterBettingPhase() {
    state.phase = 'BETTING';
    state.betTimer = liveMode ? state.betTimer : 30;
    if (!liveMode) state.activeBets = [];

    if (!liveMode) {
      const delta = Math.floor(Math.random() * 7) - 3;
      const currentPlayers = parseInt(el.playingCount.textContent) || 170;
      el.playingCount.textContent = `${Math.max(120, currentPlayers + delta)} playing`;
    }

    el.bettingStage.classList.remove('hidden');
    el.racingStage.classList.add('hidden');
    el.resultOverlay.classList.add('hidden');

    updateBetCountdown(state.betTimer, false);
    updateCircuitModeBadge();
    el.betTimerWrap.classList.remove('fire-mode');
    el.betTimerWrap.classList.add('neon-mode');

    renderVehicleGrid();
    updateWalletAndControls();
  }

  function enterRacingPhase() {
    state.phase = 'RACING';
    state.raceElapsed = 0;

    applyCircuitTheme();
    updateTrackNameOnRoad();
    setup3DRaceLineup();
    sfx.raceStart();
    sfx.startVehicleMix(state.racers);

    el.bettingStage.classList.add('hidden');
    el.racingStage.classList.remove('hidden');
    el.resultOverlay.classList.add('hidden');
    el.raceTimerText.textContent = state.raceDuration.toFixed(1);

    updateWalletAndControls();
    resizeThreeViewport();
  }

  function enterResultPhase() {
    sfx.stopVehicleMix();
    state.phase = 'RESULT';
    state.resultTimer = liveMode ? Math.max(0.5, remainingMs(live.getView()?.snapshot?.round?.resultEndAt, state.liveServerOffset) / 1000) : 4.5;

    el.raceTimerText.textContent = '0.0';

    const winner = state.winnerVehicle;
    if (!winner) return;
    el.winnerVehicleImage.src = winner.imageSrc || VEHICLE_ASSETS[winner.id] || '';
    el.winnerVehicleImage.alt = `${winner.name} winning vehicle`;
    el.winnerBannerPill.textContent = 'ROUND WINNER';
    el.winnerResultCard.classList.remove('is-loss');
    state.recentWinners.unshift({ vehicleId: winner.id, multiplier: winner.multiplier, round: state.roundNumber });
    if (state.recentWinners.length > 5) state.recentWinners.length = 5;

    el.winnerBannerPill.textContent = `${winner.name} • Winner!`;
    el.resultWinnerLine.textContent = `${winner.name} • Winner!`;

    // Dim non-winning 3D vehicles
    state.racers.forEach((r) => {
      if (!r.isWinner) {
        r.meshData.paintMat.color.multiplyScalar(0.32);
        r.meshData.selectionRing.visible = false;
      } else {
        r.meshData.selectionRing.visible = true;
        r.meshData.selectionRing.material.color.setHex(0xfacc15);
      }
    });

    if (state.activeBets.length) {
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      let totalStake = 0;
      let totalPayout = 0;
      let winningBetCount = 0;

      state.activeBets.forEach((bet) => {
        const betVehicle = VEHICLES.find((v) => v.id === bet.vehicleId);
        const didWin = bet.vehicleId === winner.id;
        const payout = didWin ? (liveMode ? Math.floor(bet.amount * winner.multiplier) : Math.round(bet.amount * winner.multiplier)) : 0;
        totalStake += bet.amount;
        totalPayout += payout;
        if (didWin) winningBetCount += 1;
        state.transactions.unshift({
          round: state.roundNumber,
          vehicle: betVehicle.name,
          bet: bet.amount,
          payout,
          won: didWin,
          time: nowStr
        });
      });

      const net = totalPayout - totalStake;
      if (winningBetCount > 0) {
        el.resultDetails.classList.remove('hidden');
        el.winnerResultCard.classList.remove('is-loss');
        if (!liveMode) state.balance += totalPayout;
        state.lastWin = totalPayout;
        state.lastWinVehicle = winner.name;
        el.resultMainTitle.textContent = 'YOU WIN!';
        el.resultMainTitle.className = 'text-4xl font-black tracking-tight uppercase win-title-3d leading-none';
        el.resultSubTitle.textContent = `${winningBetCount} WINNING BET${winningBetCount > 1 ? 'S' : ''} • CONGRATULATIONS!`;
        el.resultSubTitle.className = 'text-xs font-bold tracking-widest text-amber-300 uppercase mt-1';
        el.resultPayoutLine.textContent = `PAYOUT: 💎 ${formatNumber(totalPayout)} • NET: ${net >= 0 ? '+' : '-'}💎 ${formatNumber(Math.abs(net))}`;
        el.resultPayoutLine.className = 'text-xs font-extrabold text-cyan-300 mt-0.5';
        sfx.win();
        spawn3DFireworks();
      } else {
        // Show the same full-screen result card on a losing round as on a win.
        el.resultDetails.classList.remove('hidden');
        el.winnerResultCard.classList.add('is-loss');
        el.resultMainTitle.textContent = 'YOU LOSE';
        el.resultMainTitle.className = 'text-4xl font-black tracking-tight uppercase lose-title-3d leading-none';
        el.resultSubTitle.textContent = 'BET NOT WON • BETTER LUCK NEXT TIME';
        el.resultSubTitle.className = 'text-xs font-bold tracking-wider text-rose-300 uppercase mt-1';
        el.resultWinnerLine.textContent = `${winner.name} • WINNING VEHICLE`;
        el.resultPayoutLine.textContent = `TOTAL BET: 💎 ${formatNumber(totalStake)} • NO WIN`;
        el.resultPayoutLine.className = 'text-xs font-semibold text-purple-200/85 mt-0.5';
        sfx.lose();
      }
    } else {
      el.resultDetails.classList.add('hidden');
      el.resultMainTitle.textContent = `${winner.name.toUpperCase()} WINS`;
      el.resultMainTitle.className = 'text-3xl font-black tracking-tight uppercase win-title-3d leading-none';
      el.resultSubTitle.textContent = 'ROUND FINISHED';
      el.resultSubTitle.className = 'text-xs font-bold tracking-widest text-cyan-300 uppercase mt-1';
      el.resultPayoutLine.textContent = `Payout Multiplier: ${winner.multiplier.toFixed(1)}x`;
      el.resultPayoutLine.className = 'text-xs font-semibold text-purple-200/85 mt-0.5';
      spawn3DFireworks();
    }
    el.resultOverlay.classList.remove('hidden');
    updateWalletAndControls();
  }

  function advanceToNextRound() {
    state.roundNumber += 1;
    state.shuffleCursor = (state.shuffleCursor + 1) % VEHICLES.length;
    state.isNightMode = !state.isNightMode;
    updateCircuitModeBadge();
    enterBettingPhase();
  }

  // 30-Second Betting Countdown
  const countdownInterval = setInterval(() => {
    if (liveMode) return;
    if (state.phase === 'BETTING') {
      state.betTimer -= 1;
      if (state.betTimer > 0) {
        updateBetCountdown(state.betTimer, true);
        if (state.betTimer <= 10) {
          el.betTimerWrap.classList.add('fire-mode');
          el.betTimerWrap.classList.remove('neon-mode');
          sfx.tick(true);
        } else {
          el.betTimerWrap.classList.remove('fire-mode');
          el.betTimerWrap.classList.add('neon-mode');
          sfx.tick(false);
        }
      } else {
        enterRacingPhase();
      }
    }
  }, 1000);

  // 60FPS WebGL 3D Render & Physics Loop
  let lastTime = performance.now();
  const tempProjVec = new THREE.Vector3();

  let rafId = 0;
  function animate3D(now) {
    if (disposed) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (state.phase === 'RACING' || state.phase === 'RESULT') {
      const startX = -15.0;
      const finishX = 18.0; // Matches the right-side Gateway of Finishing Line arch

      if (state.phase === 'RACING') {
        state.raceElapsed += dt;
        const normTime = Math.min(1, state.raceElapsed / state.raceDuration);
        sfx.updateVehicleMix(normTime);
        const rem = Math.max(0, state.raceDuration - state.raceElapsed);
        el.raceTimerText.textContent = rem.toFixed(1);

        // Scroll road dashes & curbs smoothly left to reinforce forward (+X) motion.
        trackScrollGroup.position.x -= dt * 14 * 0.4;
        if (trackScrollGroup.position.x < -8) {
          trackScrollGroup.position.x += 8;
        }

        // Update each 3D racer
        state.racers.forEach((r) => {
          r.wobble += dt * 26;
          const surge1 = Math.sin((normTime - r.boost1) * Math.PI * 3) * 0.04;
          const surge2 = Math.cos((normTime - r.boost2) * Math.PI * 2.5) * 0.03;

          const planned = liveMode ? interpolatePlanProgress(state.livePlan, r.vehicle.key || optionKeyFromHugId(r.vehicle.id), normTime) : null;
          if (planned !== null) {
            r.progress = planned;
          } else if (r.isWinner) {
            const lateKick = normTime > 0.6 ? Math.pow((normTime - 0.6) / 0.4, 1.35) * 0.14 : 0;
            r.progress = Math.min(1.02, normTime * 0.88 + surge1 * 0.5 + lateKick);
          } else {
            const cap = 0.83 + r.paceVariance;
            r.progress = Math.min(cap, normTime * cap + surge1 + surge2);
          }

          const worldX = startX + (finishX - startX) * r.progress;
          r.meshData.root.position.x = worldX;
          r.meshData.root.position.y = Math.abs(Math.sin(r.wobble)) * 0.06;

          // Spin 3D wheels forward while racers move toward +X
          r.meshData.wheels.forEach((w) => {
            w.rotation.z += dt * 24;
          });

          // Spawn 3D tire/exhaust smoke
          if (Math.random() < 0.35) {
            spawnDust3D(worldX, 0, r.laneZ);
          }
        });

        // Keep the entire start-to-finish track in frame throughout the race.
        // A fixed wide composition prevents the start or finish arch from being cropped.

        if (normTime >= 1 && !liveMode) {
          enterResultPhase();
        }
      } else if (state.phase === 'RESULT') {
        if (!liveMode) state.resultTimer -= dt;
        // Keep the full finish area and winning vehicle visible during the result hold.
        // The winner remains positioned at the finish line inside the same full-track frame.

        if (!liveMode && state.resultTimer <= 0) {
          // Restore responsive full-track framing for the next round.
          frameFullRaceTrack();
          advanceToNextRound();
        }
      }

      // Update 3D Exhaust Dust Particles
      for (let i = exhaustParticles.length - 1; i >= 0; i--) {
        const p = exhaustParticles[i];
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.life -= dt * 2.2;
        p.mesh.scale.setScalar(Math.max(0.01, p.life));
        p.mesh.material.opacity = Math.max(0, p.life * 0.5);
        if (p.life <= 0) {
          raceScene.remove(p.mesh);
          exhaustParticles.splice(i, 1);
        }
      }

      // Update 3D Fireworks
      for (let i = fireworkParticles.length - 1; i >= 0; i--) {
        const f = fireworkParticles[i];
        f.mesh.position.x += f.vx * dt;
        f.mesh.position.y += f.vy * dt;
        f.mesh.position.z += f.vz * dt;
        f.vy -= 4.5 * dt;
        f.life -= dt;
        f.mesh.material.opacity = Math.max(0, f.life);
        if (f.life <= 0) {
          raceScene.remove(f.mesh);
          fireworkParticles.splice(i, 1);
        }
      }

      // Render WebGL Scene
      raceRenderer.render(raceScene, raceCamera);

      // No floating text labels: the only bet indicator is the 3D ring around the selected vehicle.
    }

    rafId = requestAnimationFrame(animate3D);
  }

  // --------------------------------------------------------------------------
  // 12. INTERACTIVE CONTROLS
  // --------------------------------------------------------------------------
  el.btnDecreaseBet.addEventListener('click', () => {
    if (state.phase !== 'BETTING') return;
    if (state.betStepIndex > 0) {
      state.betStepIndex -= 1;
      sfx.click();
      updateWalletAndControls();
    }
  });

  el.btnIncreaseBet.addEventListener('click', () => {
    if (state.phase !== 'BETTING') return;
    if (state.betStepIndex < currentBetSteps().length - 1) {
      state.betStepIndex += 1;
      sfx.click();
      updateWalletAndControls();
    }
  });

  el.btnBetNow.addEventListener('click', () => {
    if (state.phase !== 'BETTING') {
      showToast('Betting is closed during the race!', 'error');
      return;
    }
    if (!state.selectedVehicleId) {
      showToast('Please select a vehicle first!', 'error');
      return;
    }
    if (state.activeBets.some((bet) => bet.vehicleId === state.selectedVehicleId)) {
      showToast('You already placed a bet on this vehicle. Choose another one!', 'info');
      return;
    }
    if (state.activeBets.length >= (liveMode ? state.liveMaxBets : 4)) {
      showToast('You have placed bets on all 4 vehicles!', 'info');
      return;
    }
    if (liveMode && !state.liveCanBet) {
      showToast('Admin accounts can watch, but cannot place bets.', 'error');
      return;
    }

    const amount = currentBetSteps()[state.betStepIndex];
    if (state.balance < amount) {
      showToast('Insufficient diamonds!', 'error');
      return;
    }

    const vObj = VEHICLES.find((v) => v.id === state.selectedVehicleId);
    if (liveMode) {
      if (state.placingBet) return;
      state.placingBet = true;
      live.placeBet(vObj.key || optionKeyFromHugId(vObj.id), amount).then((outcome) => {
        state.placingBet = false;
        if (!outcome?.ok) {
          showToast(outcome?.message || 'Bet failed', 'error');
          return;
        }
        sfx.betPlaced();
        showToast(`Bet 💎 ${formatNumber(amount)} on ${vObj.name} (${vObj.multiplier}x)!`, 'info');
      });
      return;
    }
    state.balance -= amount;
    state.activeBets.push({
      vehicleId: vObj.id,
      amount,
      multiplier: vObj.multiplier
    });
    sfx.betPlaced();
    showToast(`Bet 💎 ${formatNumber(amount)} on ${vObj.name} (${vObj.multiplier}x)!`, 'info');
    renderVehicleGrid();
    updateWalletAndControls();
  });

  el.btnTopUp.addEventListener('click', () => {
    if (liveMode) {
      showToast('Top up from your HugCall wallet.', 'info');
      return;
    }
    state.balance += 2000;
    sfx.betPlaced();
    showToast('+2,000 Free Diamonds Added!', 'win');
    updateWalletAndControls();
  });

  function applySoundUi() {
    el.iconSoundOn.classList.toggle('hidden', !state.soundEnabled);
    el.iconSoundOff.classList.toggle('hidden', state.soundEnabled);
    el.btnSound.setAttribute('aria-pressed', state.soundEnabled ? 'true' : 'false');
    el.btnSound.title = state.soundEnabled ? 'Sound on' : 'Sound off';
  }

  applySoundUi();
  sfx.applyMute();

  el.btnSound.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    writeSoundEnabled(state.soundEnabled);
    applySoundUi();
    sfx.init();
    sfx.applyMute();
    if (state.soundEnabled) {
      if (state.phase === 'RACING' && (!sfx.engineNodes || !sfx.engineNodes.length)) {
        sfx.startVehicleMix(state.racers);
      }
      sfx.click();
    } else {
      sfx.stopVehicleMix();
    }
  });

  el.btnRules.addEventListener('click', () => {
    sfx.click();
    renderOptionsPanel('history');
    el.rulesModal.classList.remove('hidden');
  });

  el.menuHistoryTab.addEventListener('click', () => {
    sfx.click();
    renderOptionsPanel('history');
  });

  el.menuInfoTab.addEventListener('click', () => {
    sfx.click();
    renderOptionsPanel('information');
  });

  el.btnCloseModal.addEventListener('click', () => {
    sfx.click();
    el.rulesModal.classList.add('hidden');
  });

  el.rulesModal.addEventListener('click', (event) => {
    if (event.target === el.rulesModal) el.rulesModal.classList.add('hidden');
  });

  el.btnClose.addEventListener('click', () => {
    sfx.click();
    showToast(liveMode ? 'Close this game from HugCall.' : 'WebView Close Triggered (Demo Mode)', 'info');
  });

  let demoPlaying = DEMO_PLAYING_MAX;
  let demoPlayingDirection = -1;
  let lastServerPlaying = 0;

  function applyPlayingCount(serverPlaying) {
    lastServerPlaying = Number.isFinite(serverPlaying) ? serverPlaying : 0;
    if (liveMode && readDemoPlayerEnabled()) {
      el.playingCount.textContent = `${demoPlaying} playing`;
      return;
    }
    el.playingCount.textContent = `${lastServerPlaying} playing`;
  }

  function applyLiveView(view) {
    if (!view?.snapshot) return;
    const snapshot = view.snapshot;
    applyCatalogFromSnapshot(snapshot);
    state.liveCanBet = view.canBet !== false;
    const clock = nextServerClock(snapshot.serverTime, state.liveServerTime, state.liveServerOffset);
    state.liveServerTime = clock.serverTime;
    state.liveServerOffset = clock.offsetMs;
    state.balance = snapshot.balance;
    state.lastWin = snapshot.lastWin || 0;
    state.livePool = snapshot.pool || {};
    applyPlayingCount(snapshot.playing);
    if (Array.isArray(view.results) && view.results.length) {
      state.recentWinners = view.results.slice(0, 5).map((item) => ({
        winner: item.winner,
        vehicleId: hugIdFromKey(item.winner),
        round: item.roundNo,
        multiplier: item.multiplier
      }));
    } else if (Array.isArray(snapshot.recentResults)) {
      state.recentWinners = snapshot.recentResults.slice(0, 5).map((item) => ({
        winner: item.winner,
        vehicleId: hugIdFromKey(item.winner),
        round: item.roundNo,
        multiplier: item.multiplier
      }));
    }

    const round = snapshot.round;
    if (!round) {
      updateWalletAndControls();
      return;
    }

    const roundChanged = state.liveRoundId !== round.roundId;
    state.liveRoundId = round.roundId;
    state.roundNumber = round.roundNo;
    state.liveLineup = round.lineup || (round.options || []).map((option) => option.key);
    state.livePlan = round.plan;
    state.liveTrackEnabled = round.trackEnabled !== false && snapshot.game?.trackEnabled !== false;
    state.isNightMode = round.circuitMode === 'NIGHT';
    state.raceDuration = Math.max(1, (Date.parse(round.runEndAt) - Date.parse(round.betEndAt)) / 1000);
    state.activeBets = (snapshot.myBets || []).map((bet) => ({
      vehicleId: hugIdFromKey(bet.option),
      amount: bet.amount,
      multiplier: VEHICLES.find((vehicle) => vehicle.id === hugIdFromKey(bet.option))?.multiplier
    }));
    if (round.winner) {
      state.winnerVehicle = VEHICLES.find((vehicle) => vehicle.id === hugIdFromKey(round.winner) || vehicle.key === round.winner) || state.winnerVehicle;
    }

    if (round.phase === 'BETTING') {
      state.betTimer = Math.ceil(remainingMs(round.betEndAt, state.liveServerOffset) / 1000);
      if (roundChanged || state.phase !== 'BETTING') enterBettingPhase();
      else {
        updateBetCountdown(state.betTimer, false);
        updateCircuitModeBadge();
        renderVehicleGrid();
        updateWalletAndControls();
      }
      return;
    }

    if (round.phase === 'RUNNING') {
      const remaining = remainingMs(round.runEndAt, state.liveServerOffset);
      if (state.phase !== 'RACING' || roundChanged) {
        if (state.liveTrackEnabled) enterRacingPhase();
        else {
          state.phase = 'RACING';
          el.bettingStage.classList.add('hidden');
          el.racingStage.classList.add('hidden');
          updateWalletAndControls();
        }
      }
      state.raceElapsed = Math.max(0, state.raceDuration - remaining / 1000);
      return;
    }

    if (round.phase === 'RESULT' || round.phase === 'ENDED') {
      if (snapshot.settled) {
        state.balance = snapshot.settled.balance ?? state.balance;
        if (snapshot.settled.won) {
          state.lastWin = snapshot.settled.payout;
          state.lastWinVehicle = state.winnerVehicle?.name || '';
        }
      }
      if (state.phase !== 'RESULT' || roundChanged) {
        if (state.liveTrackEnabled && state.phase !== 'RACING' && state.racers.length === 0) {
          enterRacingPhase();
        }
        enterResultPhase();
      } else {
        updateWalletAndControls();
      }
    }
  }

  // --------------------------------------------------------------------------
  // 13. INITIALIZE 3D ENGINE & START GAME ON LOAD
  // --------------------------------------------------------------------------
  initThreeRaceScene();
  let liveUnsub = null;
  let liveClock = 0;
  let demoPlayingClock = 0;
  const onDemoPlayerChange = () => applyPlayingCount(lastServerPlaying);
  if (liveMode) {
    applyLiveView(live.getView());
    liveUnsub = live.subscribe(applyLiveView);
    window.addEventListener(DEMO_PLAYER_EVENT, onDemoPlayerChange);
    window.addEventListener('storage', onDemoPlayerChange);
    liveClock = window.setInterval(() => {
      const view = live.getView();
      if (!view?.snapshot?.round) return;
      const round = view.snapshot.round;
      const clock = nextServerClock(view.snapshot.serverTime, state.liveServerTime, state.liveServerOffset);
      state.liveServerTime = clock.serverTime;
      state.liveServerOffset = clock.offsetMs;
      if (state.phase === 'BETTING') {
        const next = Math.ceil(remainingMs(round.betEndAt, state.liveServerOffset) / 1000);
        if (next !== state.betTimer) {
          state.betTimer = next;
          updateBetCountdown(state.betTimer, true);
          if (state.betTimer <= 10) {
            el.betTimerWrap.classList.add('fire-mode');
            el.betTimerWrap.classList.remove('neon-mode');
          }
        }
      }
    }, 250);
    demoPlayingClock = window.setInterval(() => {
      if (!readDemoPlayerEnabled()) return;
      const stepped = nextDemoPlayingCount(demoPlaying, demoPlayingDirection);
      demoPlaying = stepped.count;
      demoPlayingDirection = stepped.direction;
      el.playingCount.textContent = `${demoPlaying} playing`;
    }, 900);
  } else {
    enterBettingPhase();
  }
  rafId = requestAnimationFrame(animate3D);

  const resizeObserver = new ResizeObserver(() => resizeThreeViewport());
  resizeObserver.observe(root);

  return () => {
    disposed = true;
    clearInterval(countdownInterval);
    if (liveClock) window.clearInterval(liveClock);
    if (demoPlayingClock) window.clearInterval(demoPlayingClock);
    window.removeEventListener(DEMO_PLAYER_EVENT, onDemoPlayerChange);
    window.removeEventListener('storage', onDemoPlayerChange);
    if (liveUnsub) liveUnsub();
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resizeThreeViewport);
    resizeObserver.disconnect();
    try { sfx.stopVehicleMix(); } catch { /* audio already disposed */ }
    if (raceRenderer) raceRenderer.dispose();
  };

}
