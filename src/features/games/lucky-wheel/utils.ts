import type { WheelPlan } from "./types";

export * from "../shared/utils";

const PALETTE = ["#7E57C2", "#42A5F5", "#26A69A", "#FFA726", "#EF5350", "#EC407A", "#FFD600", "#546E7A"];

export const segmentColor = (index: number, color?: string) => color ?? PALETTE[index % PALETTE.length];

const mod360 = (deg: number) => ((deg % 360) + 360) % 360;

/**
 * Wheel angle (degrees, clockwise) that puts the pointer at the top inside the winning
 * segment. Segment i covers [i, i+1] x (360 / count) degrees clockwise from the top.
 */
export const stopAngle = (plan: WheelPlan, count: number) => mod360(360 - (plan.segmentIndex + plan.offset) * (360 / count));

/**
 * Total clockwise turn from `rest` (where the wheel is now) to the stop angle, with
 * `plan.spins` full turns on the way.
 */
export const spinDelta = (plan: WheelPlan, count: number, rest: number) =>
  plan.spins * 360 + mod360(stopAngle(plan, count) - rest);
