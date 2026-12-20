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

/**
 * Track position (0 = start, 1 = finish) of one vehicle at race time `t` (0-1), following
 * the server's checkpoints. Monotone cubic interpolation avoids stopping at each checkpoint.
 */
export const positionAt = (plan: RacePlan, key: string, t: number) => {
  const points = [0, ...plan.checkpoints];
  const values = [0, ...(plan.progress[key] ?? plan.checkpoints)];
  const time = clamp(t, 0, 1);
  const last = Math.min(points.length, values.length) - 1;
  if (last <= 0) return 0;

  const slopes: number[] = [];
  for (let index = 0; index < last; index += 1) {
    const span = points[index + 1] - points[index];
    slopes.push(span > 0 ? (values[index + 1] - values[index]) / span : 0);
  }

  const tangents = Array.from({ length: last + 1 }, () => 0);
  tangents[0] = slopes[0];
  tangents[last] = slopes[last - 1];
  for (let index = 1; index < last; index += 1) {
    const previousSlope = slopes[index - 1];
    const nextSlope = slopes[index];
    if (previousSlope === 0 || nextSlope === 0 || Math.sign(previousSlope) !== Math.sign(nextSlope)) {
      continue;
    }

    const previousSpan = points[index] - points[index - 1];
    const nextSpan = points[index + 1] - points[index];
    const firstWeight = 2 * nextSpan + previousSpan;
    const secondWeight = nextSpan + 2 * previousSpan;
    tangents[index] =
      (firstWeight + secondWeight) /
      (firstWeight / previousSlope + secondWeight / nextSlope);
  }

  for (let index = 0; index < last; index += 1) {
    if (time > points[index + 1] && index < last - 1) continue;
    const span = points[index + 1] - points[index];
    if (span <= 0) continue;

    const local = clamp((time - points[index]) / span, 0, 1);
    const startValue = values[index];
    const endValue = values[index + 1];
    const startTangent = tangents[index] * span;
    const endTangent = tangents[index + 1] * span;
    const localSquared = local * local;
    const localCubed = localSquared * local;
    const interpolated =
      (2 * localCubed - 3 * localSquared + 1) * startValue +
      (localCubed - 2 * localSquared + local) * startTangent +
      (-2 * localCubed + 3 * localSquared) * endValue +
      (localCubed - localSquared) * endTangent;
    return clamp(interpolated, Math.min(startValue, endValue), Math.max(startValue, endValue));
  }
  return values[last];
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
  SPORTS_CAR: "/games/car-racing/car-selection/sports_car.png",
  MOTORBIKE: "/games/car-racing/car-selection/motorbike.png",
  JEEP: "/games/car-racing/car-selection/jeep.png",
  SEDAN: "/games/car-racing/car-selection/sedan.png",
};

const RACING_VEHICLE_IMAGES: Record<string, string> = {
  SPORTS_CAR: "/games/car-racing/while-play/car_rear.png",
  MOTORBIKE: "/games/car-racing/while-play/bike_rear.png",
  JEEP: "/games/car-racing/while-play/jeep_rear.png",
  SEDAN: "/games/car-racing/while-play/sedan_rear.png",
};

const RACE_SCENE_IMAGES: Record<string, string> = {
  MOTORBIKE: "/games/car-racing/race-vehicles/bike.png",
  BIKE: "/games/car-racing/race-vehicles/bike.png",
  SPORTS_CAR: "/games/car-racing/race-vehicles/sportscar.png",
  SPORTSCAR: "/games/car-racing/race-vehicles/sportscar.png",
  SUPERCAR: "/games/car-racing/race-vehicles/supercar.png",
  JEEP: "/games/car-racing/race-vehicles/jeep.png",
  SEDAN: "/games/car-racing/race-vehicles/familycar.png",
  FAMILYCAR: "/games/car-racing/race-vehicles/familycar.png",
  TRACTOR: "/games/car-racing/race-vehicles/tractor.png",
  MONSTERTRUCK: "/games/car-racing/race-vehicles/monstertruck.png",
  TRUCK: "/games/car-racing/race-vehicles/truck.png",
};

export const colorOf = (key: string, color?: string) => color ?? DEFAULT_COLORS[key] ?? "#7C4DFF";

export const selectionVehicleImage = (key: string, fallback?: string) =>
  SELECTION_VEHICLE_IMAGES[key.toUpperCase()] ?? fallback;

export const racingVehicleImage = (key: string, fallback?: string) =>
  RACING_VEHICLE_IMAGES[key.toUpperCase()] ?? fallback;

export const raceSceneVehicleImage = (key: string, fallback?: string) =>
  RACE_SCENE_IMAGES[key.toUpperCase()] ?? racingVehicleImage(key, fallback);
