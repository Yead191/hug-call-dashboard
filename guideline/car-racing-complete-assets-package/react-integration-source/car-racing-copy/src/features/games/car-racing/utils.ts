import type { RacePlan } from "./types";

const coinFormat = new Intl.NumberFormat("en-US");

/** 48000 -> "48,000" */
export const formatCoins = (n: number) => coinFormat.format(Math.max(0, Math.floor(n)));

/** 48000 -> "48K", 1250000 -> "1.25M" (for tight spots). */
export const formatCompact = (n: number) => {
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(2)}M`;
  if (n >= 10_000) return `${+(n / 1000).toFixed(1)}K`;
  return formatCoins(n);
};

export const serverNow = (offsetMs: number) => Date.now() + offsetMs;

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Whole seconds left until `iso`, never negative. */
export const secondsUntil = (iso: string, offsetMs: number) =>
  Math.max(0, Math.ceil((new Date(iso).getTime() - serverNow(offsetMs)) / 1000));

const smoothstep = (x: number) => x * x * (3 - 2 * x);

/**
 * Track position (0 = start, 1 = finish) of one vehicle at race time `t` (0-1), following
 * the server's checkpoints. Smooth inside each segment and never moves backwards.
 */
export const positionAt = (plan: RacePlan, key: string, t: number) => {
  const points = [0, ...plan.checkpoints];
  const values = [0, ...(plan.progress[key] ?? plan.checkpoints)];
  const time = clamp(t, 0, 1);
  for (let i = 1; i < points.length; i++) {
    if (time <= points[i]) {
      const span = points[i] - points[i - 1] || 1;
      const local = smoothstep((time - points[i - 1]) / span);
      return values[i - 1] + (values[i] - values[i - 1]) * local;
    }
  }
  return values[values.length - 1];
};

export const raceTrackVehiclePosition = (index: number, count: number, progress: number) => {
  const raceProgress = clamp(progress, 0, 1);
  const perspective = 1 - raceProgress * 0.88;
  const y = 74 + perspective * (274 - 74 - 26);
  const roadLeft = 86 + perspective * (18 - 86);
  const roadRight = 272 + perspective * (340 - 272);
  const laneCenter = count <= 1 ? 0.5 : (index + 0.5) / count;
  const x = roadLeft + laneCenter * (roadRight - roadLeft);
  return {
    left: (x / 358) * 100,
    bottom: ((274 - y) / 274) * 100,
    scale: 0.52 + perspective * 0.56,
  };
};

export const cx = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(" ");

/** A key that is new for every tap (backend idempotency). */
export const newIdempotencyKey = () =>
  `bet-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const DEFAULT_COLORS: Record<string, string> = {
  SPORTS_CAR: "#E53935",
  MOTORBIKE: "#FDD835",
  JEEP: "#1E88E5",
  SEDAN: "#8E24AA",
};

const SELECTION_VEHICLE_IMAGES: Record<string, string> = {
  SPORTS_CAR: "/games/car-racing/vehicles/sportscar.png",
  MOTORBIKE: "/games/car-racing/vehicles/bike.png",
  JEEP: "/games/car-racing/vehicles/jeep.png",
  SEDAN: "/games/car-racing/vehicles/familycar.png",
  SUPER_CAR: "/games/car-racing/vehicles/supercar.png",
  TRUCK: "/games/car-racing/vehicles/truck.png",
  TRACTOR: "/games/car-racing/vehicles/tractor.png",
  MONSTER_TRUCK: "/games/car-racing/vehicles/monstertruck.png",
};

const RACING_VEHICLE_IMAGES: Record<string, string> = {
  SPORTS_CAR: "/games/car-racing/vehicles/sportscar.png",
  MOTORBIKE: "/games/car-racing/vehicles/bike.png",
  JEEP: "/games/car-racing/vehicles/jeep.png",
  SEDAN: "/games/car-racing/vehicles/familycar.png",
  SUPER_CAR: "/games/car-racing/vehicles/supercar.png",
  TRUCK: "/games/car-racing/vehicles/truck.png",
  TRACTOR: "/games/car-racing/vehicles/tractor.png",
  MONSTER_TRUCK: "/games/car-racing/vehicles/monstertruck.png",
};

export const colorOf = (key: string, color?: string) => color ?? DEFAULT_COLORS[key] ?? "#7C4DFF";

export const selectionVehicleImage = (key: string, fallback?: string) =>
  SELECTION_VEHICLE_IMAGES[key.toUpperCase()] ?? fallback;

export const racingVehicleImage = (key: string, fallback?: string) =>
  RACING_VEHICLE_IMAGES[key.toUpperCase()] ?? fallback;
