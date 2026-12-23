/**
 * View types shared by every HugCall game UI (Car Racing, Lucky Wheel, Lucky 28).
 * Shapes match the backend payloads (GET /games/:gameType, socket game.* events), so wiring
 * real data later is a straight pass-through. Nothing here talks to a server.
 */

export type GamePhase = "BETTING" | "RUNNING" | "RESULT" | "ENDED";
export type BetStatus = "PENDING" | "WON" | "LOST";
/** PICK: the player picks an option. WHEEL: the player only stakes; the wheel picks the multiplier. */
export type GameMode = "PICK" | "WHEEL";

/** The single option every bet goes on in a WHEEL game. */
export const WHEEL_STAKE_OPTION = "STAKE";

export type CircuitMode = "DAY" | "NIGHT";
export type CircuitModeSource = "FIXED" | "ALTERNATE" | "SCHEDULE";
export type CircuitModePolicy = "ALTERNATE" | "DAY_ONLY" | "NIGHT_ONLY" | "SCHEDULE";

export interface CarCircuitConfig {
  dayEnabled: boolean;
  nightEnabled: boolean;
  modePolicy: CircuitModePolicy;
  timezone: string;
}

export interface GameOption {
  key: string; // vehicle key, wheel segment key ("X5", "TRY_AGAIN") or number key ("N7")
  name: string; // shown to the user
  color?: string; // #RRGGBB
  image?: string; // optional custom art
  imageUrl?: string | null;
  subtitle?: string;
  hugId?: string;
  bodyType?: string;
  multiplier: number; // 2.4 = bet x 2.4 back on a win; 0 = lose (wheel only)
  probability: number; // percent
  weight?: number;
  enabled?: boolean;
  sortOrder?: number;
}

export interface GameRules {
  gameType: string;
  mode?: GameMode;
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
  allowedBets?: number[];
  maxBetsPerRound?: number;
  winResultSeconds?: number;
  loseResultSeconds?: number;
  activeCarsPerRace?: number;
  rotationEnabled?: boolean;
  fixedLineup?: string[] | null;
  trackEnabled?: boolean;
  circuit?: CarCircuitConfig;
  payoutRule?: string;
}

/** Server race animation plan for Car Racing. */
export interface RacePlan {
  ranking: string[];
  checkpoints: number[];
  progress: Record<string, number[]>;
}

/** A round. `TPlan` is the game's animation plan (race, wheel stop, ball draw). */
export interface GameRound<TPlan = unknown> {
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
  winner: string | null; // null while BETTING
  plan: TPlan | null; // null while BETTING
  serverSeed: string | null; // null until RESULT
  lineup?: string[];
  circuitMode?: CircuitMode;
  circuitModeSource?: CircuitModeSource;
  trackEnabled?: boolean;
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
  multiplier?: number;
  completedAt?: string;
  lineup?: string[];
  circuitMode?: CircuitMode;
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

/** Everything a game screen renders. The host page keeps it up to date. */
export interface GameViewState<TPlan = unknown> {
  rules: GameRules;
  round: GameRound<TPlan> | null;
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
  /** The picked option (PICK games). Left out in WHEEL games. */
  option?: string;
  amount: number;
}

/** What the host returns after trying a bet. `errorType` follows the backend codes. */
export type PlaceBetOutcome =
  | { ok: true; balance?: number; optionTotal?: number }
  | {
      ok: false;
      errorType: string;
      message: string;
      errorMessages?: Array<{ path: string; message: string }>;
    };
