import type { GameMode } from "@/features/games/shared/types";

export interface WeightedGameOption {
  key: string;
  multiplier: number;
  weight: number;
  enabled: boolean;
}

export function previewGameRtp(options: WeightedGameOption[], mode: GameMode) {
  const enabledWeight = options
    .filter((option) => option.enabled)
    .reduce((sum, option) => sum + (Number.isFinite(option.weight) && option.weight > 0 ? option.weight : 0), 0);
  const rows = new Map(options.map((option) => {
    const chance = option.enabled && enabledWeight > 0 && Number.isFinite(option.weight)
      ? (option.weight / enabledWeight) * 100
      : 0;
    return [option.key, { chance, rtp: chance * option.multiplier }] as const;
  }));
  const enabledRtp = options
    .filter((option) => option.enabled)
    .map((option) => rows.get(option.key)?.rtp ?? 0);
  const gameRtp = mode === "WHEEL"
    ? enabledRtp.reduce((sum, rtp) => sum + rtp, 0)
    : Math.max(0, ...enabledRtp);
  const tooHigh = mode === "WHEEL"
    ? new Set(gameRtp > 100 ? options.filter((option) => option.enabled).map((option) => option.key) : [])
    : new Set(options.filter((option) => (rows.get(option.key)?.rtp ?? 0) > 100).map((option) => option.key));

  return { enabledWeight, rows, gameRtp, tooHigh };
}
