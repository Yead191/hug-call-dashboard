import { formatCoins } from "../utils";

interface Props {
  lastWin?: number;
  balance: number;
  onTopUp?: () => void;
}

/** Last Win and My Balance bar at the bottom of the sheet. */
export function GameFooter({ lastWin = 0, balance, onTopUp }: Props) {
  return (
    <div className="mt-auto flex items-center gap-3 border-t border-white/10 bg-black/25 px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))]">
      <div className="flex-1 rounded-xl bg-white/[0.06] px-3 py-1.5">
        <p className="text-[10px] uppercase tracking-widest text-white/40">Last Win</p>
        <p className="text-sm font-extrabold text-amber-300 tabular-nums">{formatCoins(lastWin)} ◆</p>
      </div>
      <div className="flex flex-1 items-center rounded-xl bg-white/[0.06] px-3 py-1.5">
        <div className="flex-1">
          <p className="text-[10px] uppercase tracking-widest text-white/40">My Balance</p>
          <p className="text-sm font-extrabold text-white tabular-nums">{formatCoins(balance)} ◆</p>
        </div>
        {onTopUp ? (
          <button
            type="button"
            onClick={onTopUp}
            aria-label="Top up"
            className="grid h-7 w-7 place-items-center rounded-full bg-amber-400 text-lg font-bold leading-none text-[#2a1600] active:scale-90"
          >
            +
          </button>
        ) : null}
      </div>
    </div>
  );
}
