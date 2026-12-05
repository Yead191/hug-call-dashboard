/**
 * View types for the Lucky 28 game UI (gameType "LUCKY_28", mode "PICK", numbers 1-28).
 * The common shapes live in ../shared/types; this file adds the draw plan.
 */
import type { GameRound, GameViewState } from "../shared/types";

export * from "../shared/types";

/** Balls shown before the winning one (sent by the server with game.round.running). */
export interface DrawPlan {
  decoys: string[]; // option keys ("N3"...), never the winner
}

export type Lucky28Round = GameRound<DrawPlan>;
export type Lucky28ViewState = GameViewState<DrawPlan>;
