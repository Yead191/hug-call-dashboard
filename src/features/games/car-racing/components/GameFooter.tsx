import { formatCoins } from "../utils";

interface Props {
  lastWin?: number;
  balance: number;
  onTopUp?: () => void;
}

/** Last Win and My Balance bar at the bottom of the sheet. */
export function GameFooter({ lastWin = 0, balance, onTopUp }: Props) {
  return (
    <div className="grid grid-cols-2 gap-2 px-3 pt-1.5">
      <div className="min-w-0 rounded-xl border border-white/[0.07] bg-[#2a0a5c]/85 px-3 py-2">
        <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-white/45">Last Win</p>
        <p className="cr-display-font mt-0.5 truncate text-[11px] font-extrabold tabular-nums text-cyan-100">
          <span className="inline-flex items-center gap-1">
            {formatCoins(lastWin)}
            <img
              src="/images/diamond.png"
              alt=""
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 object-contain drop-shadow-[0_0_4px_rgba(34,211,238,.35)]"
            />
          </span>
        </p>
      </div>
      <div className="flex min-w-0 items-center rounded-xl border border-white/[0.07] bg-[#2a0a5c]/85 px-3 py-2">
        <div className="min-w-0 flex-1">
          <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-white/45">My Balance</p>
          <p className="cr-display-font mt-0.5 truncate text-[11px] font-extrabold tabular-nums text-white">
            <span className="inline-flex items-center gap-1">
              {formatCoins(balance)}
              <img
                src="/images/diamond.png"
                alt=""
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 object-contain drop-shadow-[0_0_4px_rgba(34,211,238,.35)]"
              />
            </span>
          </p>
        </div>
        {onTopUp ? (
          <button
            type="button"
            onClick={onTopUp}
            aria-label="Top up"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cyan-300 text-lg font-bold leading-none text-[#10042d] active:scale-90"
          >
            +
          </button>
        ) : null}
      </div>
    </div>
  );
}
