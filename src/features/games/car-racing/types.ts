import type { GameRound, GameViewState } from "../shared/types";

export * from "../shared/types";

export interface RacePlan {
  ranking: string[];
  checkpoints: number[];
  progress: Record<string, number[]>;
}

export type Round = GameRound<RacePlan>;
export type CarRacingViewState = GameViewState<RacePlan>;
