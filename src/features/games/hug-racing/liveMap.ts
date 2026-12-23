import { APP_CONFIG } from "@/config/app.config";
import { getImageUrl } from "@/lib/getImageUrl";
import type { GameStateSnapshot } from "@/features/games/game.types";
import type { GameOption, GameRound, Pool, RecentResult } from "@/features/games/shared/types";
import { HUG_RACING_VEHICLE_IDS } from "./rotation";

export const KEY_TO_HUG_ID: Record<string, string> = {
  BIKE: "bike",
  SUPERCAR: "supercar",
  SPORTSCAR: "sportscar",
  JEEP: "jeep",
  FAMILYCAR: "familycar",
  TRACTOR: "tractor",
  MONSTERTRUCK: "monstertruck",
  TRUCK: "truck",
};

export const HUG_ID_TO_KEY: Record<string, string> = Object.fromEntries(
  Object.entries(KEY_TO_HUG_ID).map(([key, hugId]) => [hugId, key]),
);

export function hugIdFromKey(key?: string | null, hugId?: string | null) {
  if (hugId && HUG_RACING_VEHICLE_IDS.includes(hugId as (typeof HUG_RACING_VEHICLE_IDS)[number])) return hugId;
  if (!key) return "bike";
  return KEY_TO_HUG_ID[key] ?? key.toLowerCase();
}

export function optionKeyFromHugId(hugId: string) {
  return HUG_ID_TO_KEY[hugId] ?? hugId.toUpperCase();
}

export function engineBodyType(bodyType?: string, hugId?: string) {
  if (bodyType === "monstertruck" || bodyType === "monster") return "monster";
  return bodyType || hugId || "supercar";
}

export function resolveVehicleArt(option?: Pick<GameOption, "image" | "imageUrl" | "hugId" | "key"> | null) {
  const hugId = hugIdFromKey(option?.key, option?.hugId);
  const path = option?.imageUrl || option?.image;
  if (path) {
    const resolved = getImageUrl(path) || path;
    if (/^https?:\/\//i.test(resolved) || resolved.startsWith("data:") || resolved.startsWith("blob:")) return resolved;
    if (resolved.startsWith("/")) {
      try {
        return `${new URL(APP_CONFIG.apiUrl).origin}${resolved}`;
      } catch {
        return resolved;
      }
    }
    return resolved;
  }
  return `/games/hug-racing/vehicles/${hugId}.png`;
}

export function remainingMs(endAt: string | undefined, serverOffsetMs: number) {
  if (!endAt) return 0;
  return Math.max(0, Date.parse(endAt) - (Date.now() + serverOffsetMs));
}

export function nextServerClock(
  serverTime: string | undefined,
  previousServerTime: string | null,
  previousOffsetMs: number,
  now = Date.now(),
) {
  if (!serverTime || serverTime === previousServerTime) {
    return { serverTime: previousServerTime, offsetMs: previousOffsetMs };
  }
  const parsed = Date.parse(serverTime);
  if (!Number.isFinite(parsed)) {
    return { serverTime: previousServerTime, offsetMs: previousOffsetMs };
  }
  return { serverTime, offsetMs: parsed - now };
}

export function interpolatePlanProgress(
  plan: GameRound["plan"],
  optionKey: string,
  normTime: number,
) {
  if (!plan || typeof plan !== "object") return null;
  const progress = (plan as { progress?: Record<string, number[]> }).progress?.[optionKey];
  const checkpoints = (plan as { checkpoints?: number[] }).checkpoints;
  if (!Array.isArray(progress) || !progress.length) return null;
  const points = Array.isArray(checkpoints) && checkpoints.length === progress.length ? checkpoints : progress.map((_, index) => (index + 1) / progress.length);
  if (normTime <= 0) return 0;
  if (normTime >= 1) return progress[progress.length - 1] ?? 1;
  let previousT = 0;
  let previousP = 0;
  for (let index = 0; index < points.length; index += 1) {
    const t = points[index];
    const p = progress[index];
    if (normTime <= t) {
      const span = t - previousT || 1;
      return previousP + ((p - previousP) * (normTime - previousT)) / span;
    }
    previousT = t;
    previousP = p;
  }
  return progress[progress.length - 1] ?? 1;
}

export interface HugLiveView {
  snapshot: GameStateSnapshot;
  results: RecentResult[];
  canBet: boolean;
}

export function poolForHugId(pool: Pool, hugId: string) {
  return pool[optionKeyFromHugId(hugId)] ?? pool[hugId] ?? { amount: 0, players: 0 };
}
