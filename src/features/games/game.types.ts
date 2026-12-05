import type {
  CarRacingViewState,
  GameRules,
  Round,
} from "./car-racing/types";

export interface GamePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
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
  color?: string;
  image?: string;
  multiplier: number;
  weight: number;
  enabled: boolean;
  sortOrder: number;
  rtp?: number;
  rtpPercent?: number;
}

export interface GameAdminConfig extends Omit<GameRules, "options"> {
  name?: string;
  version?: number;
  updatedBy?: string | { name?: string };
  updatedAt?: string;
  rtp?: Array<{ key: string; rtpPercent: number }>;
  options: GameAdminOption[];
}

export interface GameStats {
  gameType: string;
  rounds: number;
  betCount: number;
  uniquePlayers: number;
  totalBet: number;
  totalPayout: number;
  houseProfit: number;
  actualRtpPercent: number;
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

export interface GameAdminRound extends Round {
  totals: GameRoundTotals | null;
  houseProfit?: number;
}

export interface GameAdminBet {
  _id?: string;
  user?: { _id: string; name: string; image?: string };
  option: string;
  amount: number;
  multiplier?: number;
  status: string;
  payout: number;
  source?: { type: string; id?: string } | null;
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
  user: { _id: string; name: string; image?: string };
  userId?: string;
  reason?: string;
  blockedBy?: { _id?: string; name?: string } | string;
  createdAt: string;
}

export interface GameStateSnapshot {
  game: GameRules;
  round: Round | null;
  serverTime: string;
  pool: CarRacingViewState["pool"];
  myBets: CarRacingViewState["myBets"];
  balance: number;
  recentResults: CarRacingViewState["recentResults"];
  playing: number;
  settled?: CarRacingViewState["settled"];
  topWinners?: CarRacingViewState["topWinners"];
  lastWin?: number;
}

export interface GameStateEvent {
  round?: Round;
  pool?: CarRacingViewState["pool"];
  playing?: number;
  topWinners?: CarRacingViewState["topWinners"];
  settled?: CarRacingViewState["settled"];
}
