import type { DrawPlan } from "./types";

export * from "../shared/utils";

/** Ball colours by number range, like a lottery set. */
export const ballColor = (n: number) => {
  if (n <= 7) return "#E53935";
  if (n <= 14) return "#FB8C00";
  if (n <= 21) return "#1E88E5";
  return "#43A047";
};

/** "N7" -> 7 (falls back to the option name). */
export const numberOf = (key: string, name?: string) => Number(key.replace(/^N/, "")) || Number(name) || 0;

/**
 * The draw at clock t (0-1): decoys one after another, then the winner. Returns the balls
 * already shown and the ball on show now.
 */
export const drawAt = (plan: DrawPlan, winner: string, t: number) => {
  const sequence = [...plan.decoys, winner];
  const index = Math.min(sequence.length - 1, Math.floor(Math.max(0, t) * sequence.length));
  return { shown: sequence.slice(0, index), current: sequence[index], isWinner: index === sequence.length - 1 };
};
