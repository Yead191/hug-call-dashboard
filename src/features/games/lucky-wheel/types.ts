/**
 * View types for the Lucky Wheel game UI (gameType "LUCKY_WHEEL", mode "WHEEL").
 * The common shapes live in ../shared/types; this file adds the wheel plan.
 */
import type { GameRound, GameViewState } from "../shared/types";

export * from "../shared/types";

/** Where the wheel stops (sent by the server with game.round.running). */
export interface WheelPlan {
  segmentIndex: number; // index of the winning segment in round.options, clockwise from the top
  spins: number; // full turns before stopping
  offset: number; // 0-1, where inside the segment the pointer lands
}

export type WheelRound = GameRound<WheelPlan>;
export type LuckyWheelViewState = GameViewState<WheelPlan>;
