/**
 * View types for the Car Racing game UI.
 * Shapes match the HugCall backend payloads (GET /games/CAR_RACING, socket game.* events),
 * so wiring real data later is a straight pass-through. Nothing here talks to a server.
 */

export type GamePhase = "BETTING" | "RUNNING" | "RESULT" | "ENDED";
export type BetStatus = "PENDING" | "WON" | "LOST";

export interface GameOption {
  key: string; // "SPORTS_CAR" | "MOTORBIKE" | "JEEP" | "SEDAN" | ...
  name: string;
  color?: string; // #RRGGBB
  image?: string; // optional custom art; built-in SVG is used when missing
  multiplier: number; // 2.4 = bet x 2.4 back on a win
  probability: number; // percent
}

export interface GameRules {
  gameType: string;
  enabled: boolean;
  minBet: number;
  maxBet: number;
  defaultBet: number;
  betStep: number;
  maxBetPerRound: number;
  bettingSeconds: number;
  runningSeconds: number;
  resultSeconds: number;
  options: GameOption[];
}

export interface RacePlan {
  ranking: string[]; // winner first
  checkpoints: number[]; // fractions of the running phase, e.g. [0.25, 0.5, 0.75, 1]
  progress: Record<string, number[]>; // per option: track position (0-1) at each checkpoint
}

export interface Round {
  roundId: string;
  roundNo: number;
  phase: GamePhase;
  startedAt: string; // ISO
  betEndAt: string;
  runEndAt: string;
  resultEndAt: string;
  options: GameOption[];
  minBet: number;
  maxBet: number;
  maxBetPerRound: number;
  seedHash: string;
  winner: string | null;
  plan: RacePlan | null;
  serverSeed: string | null;
}

export type Pool = Record<string, { amount: number; players: number }>;

export interface MyBet {
  option: string;
  amount: number;
  status: BetStatus;
  payout: number;
}

export interface RecentResult {
  roundId: string;
  roundNo: number;
  winner: string | null;
}

export interface TopWinner {
  user: { _id: string; name: string; image: string } | null;
  payout: number;
}

/** My result for a finished round (socket `game.bet.settled`). */
export interface SettledResult {
  roundId: string;
  won: boolean;
  totalBet: number;
  payout: number;
  balance: number | null;
}

/** Everything the screen renders. The host page keeps it up to date. */
export interface CarRacingViewState {
  rules: GameRules;
  round: Round | null;
  pool: Pool;
  myBets: MyBet[];
  balance: number;
  recentResults: RecentResult[];
  playing: number;
  /** serverTime - deviceTime in ms, measured when the state was loaded. */
  serverOffsetMs: number;
  /** My result for the current round, once known. */
  settled?: SettledResult | null;
  topWinners?: TopWinner[];
  /** Biggest win of mine shown in the footer. */
  lastWin?: number;
}

export interface PlaceBetInput {
  roundId: string;
  option: string;
  amount: number;
}

/** What the host returns after trying a bet. `errorType` follows the backend codes. */
export type PlaceBetOutcome =
  | { ok: true; balance?: number; optionTotal?: number }
  | { ok: false; errorType: string; message: string };
