const coinFormat = new Intl.NumberFormat("en-US");

/** 48000 -> "48,000" */
export const formatCoins = (n: number) => coinFormat.format(Math.max(0, Math.floor(n)));

/** 48000 -> "48K", 1250000 -> "1.25M" (for tight spots). */
export const formatCompact = (n: number) => {
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(2)}M`;
  if (n >= 10_000) return `${+(n / 1000).toFixed(1)}K`;
  return formatCoins(n);
};

export const serverNow = (offsetMs: number) => Date.now() + offsetMs;

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Whole seconds left until `iso`, never negative. */
export const secondsUntil = (iso: string, offsetMs: number) =>
  Math.max(0, Math.ceil((new Date(iso).getTime() - serverNow(offsetMs)) / 1000));

export const smoothstep = (x: number) => x * x * (3 - 2 * x);

/** Fast start, long gentle stop (wheel spin). */
export const easeOutQuart = (x: number) => 1 - Math.pow(1 - clamp(x, 0, 1), 4);

export const cx = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(" ");

/** A key that is new for every tap (backend idempotency). Reuse it only to retry the same tap. */
export const newIdempotencyKey = () =>
  `bet-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/** Default English texts for the backend error types. */
export const DEFAULT_ERRORS: Record<string, string> = {
  INSUFFICIENT_BALANCE: "Insufficient Balance",
  BET_TOO_SMALL: "Bet is below the minimum",
  BET_TOO_LARGE: "Bet is above the maximum",
  ROUND_LIMIT_REACHED: "Round limit reached",
  BETTING_CLOSED: "Betting closed",
  ROUND_NOT_CURRENT: "Round changed, please try again",
  INVALID_OPTION: "Pick an option first",
  GAME_DISABLED: "Game is not available right now",
  GAME_BLOCKED: "You can't play games",
  NETWORK: "Network problem, please try again",
};
