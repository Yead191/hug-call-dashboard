import type {
  CarCircuitConfig,
  CircuitMode,
  CircuitModePolicy,
  CircuitModeSource,
  GameMode,
  GameRound,
  GameRules,
  MyBet,
  Pool,
  RecentResult,
  SettledResult,
  TopWinner,
} from "./shared/types";

export interface GamePagination {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
  totalPage?: number;
}

export interface GameApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: GamePagination;
}

export interface GameAdminOption {
  key: string;
  name: string;
  subtitle?: string;
  hugId?: string;
  bodyType?: string;
  color?: string;
  image?: string;
  imageUrl?: string | null;
  multiplier: number;
  weight: number;
  enabled: boolean;
  sortOrder: number;
  rtp?: number;
  rtpPercent?: number;
}

export interface CarLineupVehicleRtp {
  key: string;
  rtpPercent: number;
}

export interface CarLineupRtp {
  lineup: string[];
  rtp: CarLineupVehicleRtp[];
  maxRtpPercent: number;
}

export interface GameAdminConfig extends Omit<GameRules, "options"> {
  mode: GameMode;
  name?: string;
  version?: number;
  updatedBy?: string | { name?: string } | null;
  updatedAt?: string;
  rtp?: Array<{ key: string; rtpPercent: number }>;
  rtpPercent?: number;
  options: GameAdminOption[];
  lineups?: CarLineupRtp[];
}

export interface CarRacingLiveRace {
  roundId: string;
  roundNo: number;
  phase: string;
  betEndAt?: string;
  runEndAt?: string;
  resultEndAt?: string;
  lineup: string[];
  circuitMode?: CircuitMode;
  circuitModeSource?: CircuitModeSource;
  trackEnabled?: boolean;
  options?: Array<{
    key: string;
    name: string;
    multiplier: number;
    probability?: number;
    image?: string | null;
  }>;
  pool?: Pool;
  winner?: string | null;
}

export interface CarRacingLiveState {
  enabled: boolean;
  phase: string;
  serverTime: string;
  players: {
    totalRegistered: number;
    activeNow: number;
    inCurrentRace: number;
  };
  currentRace: CarRacingLiveRace | null;
  previousRace?: {
    roundNo: number;
    winner: string | null;
    lineup?: string[];
    circuitMode?: CircuitMode;
  } | null;
}

export interface CarRacingSchedule {
  scheduleId: string;
  circuitMode: CircuitMode;
  timezone: string;
  startTime: string;
  endTime: string;
  daysOfWeek?: number[];
  crossesMidnight?: boolean;
  enabled: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CarRacingScheduleList {
  modePolicy: string;
  active: boolean;
  schedules: CarRacingSchedule[];
}

export interface CarRacingScheduleInput {
  circuitMode: CircuitMode;
  startTime: string;
  endTime: string;
  daysOfWeek?: number[];
  timezone?: string;
  enabled?: boolean;
}

export type { CarCircuitConfig, CircuitMode, CircuitModeSource, CircuitModePolicy };

export interface GameStats {
  gameType: string;
  rounds: number;
  betCount: number;
  uniquePlayers: number;
  totalBet: number;
  totalPayout: number;
  houseProfit: number;
  actualRtpPercent: number | null;
  winsByOption: Array<{ option: string; rounds: number }>;
  topWinners: GamePlayerSummary[];
  topLosers: GamePlayerSummary[];
}

export interface GamePlayerSummary {
  user: { _id: string; name: string; image?: string } | null;
  totalBet: number;
  payout: number;
  net: number;
}

export interface GameRoundTotals {
  totalBet: number;
  totalPayout: number;
  betCount: number;
  playerCount: number;
  winnerCount: number;
}

export interface GameAdminRound extends GameRound<unknown> {
  totals: GameRoundTotals | null;
  houseProfit?: number | null;
  lineup?: string[];
  circuitMode?: CircuitMode;
}

export interface GameAdminBet {
  _id?: string;
  betId?: string;
  user?: { _id: string; name: string; image?: string };
  option: string;
  amount: number;
  multiplier?: number;
  status: string;
  payout: number;
  source?: { type: string; id?: string } | null;
  sourceType?: string | null;
  sourceId?: string | null;
  createdAt?: string;
  round?: { roundId: string; roundNo: number; winner?: string | null };
}

export interface GameRoundDetail extends GameAdminRound {
  round?: GameAdminRound;
  pool?: Record<string, { amount: number; players: number }>;
  verification?: { hashMatches: boolean; winner: string | null };
  bets?: GameAdminBet[];
}

export interface GameBlockedPlayer {
  user: { _id: string; name: string; image?: string } | null;
  userId?: string;
  reason?: string;
  blockedBy?: { _id?: string; name?: string } | string;
  createdAt: string;
}

export interface GameStateSnapshot<TPlan = unknown> {
  game: GameRules;
  round: GameRound<TPlan> | null;
  serverTime: string;
  pool: Pool;
  myBets: MyBet[];
  balance: number;
  recentResults: RecentResult[];
  playing: number;
  settled?: SettledResult | null;
  topWinners?: TopWinner[];
  lastWin?: number;
}

export interface GameStateEvent {
  round?: GameRound<unknown>;
  pool?: Pool;
  playing?: number;
  topWinners?: TopWinner[];
  settled?: SettledResult;
}
