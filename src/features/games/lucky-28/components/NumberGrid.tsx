import type { GameOption, MyBet, Pool } from "../types";
import { cx, formatCompact, numberOf } from "../utils";

interface Props {
  options: GameOption[];
  selected: string | null;
  onSelect: (key: string) => void;
  pool: Pool;
  myBets: MyBet[];
  disabled?: boolean;
  /** Result screen: highlights the drawn number and dims the rest. */
  winner?: string | null;
}

/** 7-column grid of the numbers. Selected = cyan, my numbers = green badge, winner = gold. */
export function NumberGrid({ options, selected, onSelect, pool, myBets, disabled, winner }: Props) {
  const sameMultiplier = options.every((o) => o.multiplier === options[0]?.multiplier);
  const mine = new Map<string, number>();
  for (const b of myBets) mine.set(b.option, (mine.get(b.option) ?? 0) + b.amount);
  return (
    <div className="px-3">
      {sameMultiplier && options[0] ? (
        <p className="mb-1.5 text-center text-xs text-white/60">
          Every number pays <span className="font-extrabold text-amber-300">{options[0].multiplier}×</span>
        </p>
      ) : null}
      <div className="grid grid-cols-7 gap-1.5">
        {options.map((o) => {
          const n = numberOf(o.key, o.name);
          const isSelected = selected === o.key;
          const isWinner = winner === o.key;
          const my = mine.get(o.key) ?? 0;
          return (
            <button
              key={o.key}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(o.key)}
              aria-pressed={isSelected}
              title={`Pool ${formatCompact(pool[o.key]?.amount ?? 0)}`}
              className={cx(
                "relative flex aspect-square flex-col items-center justify-center rounded-xl border text-base font-extrabold transition-all",
                "active:scale-95 disabled:active:scale-100",
                isWinner
                  ? "border-amber-300 bg-gradient-to-b from-[#ffd54f] to-[#ff9800] text-[#3b1d00] shadow-[0_0_16px_rgba(255,193,7,0.8)] animate-[hg-pop_0.4s_ease-out]"
                  : isSelected
                    ? "border-[#67f3ff] bg-[#67f3ff] text-[#0b1638] shadow-[0_0_12px_rgba(103,243,255,0.55)]"
                    : "border-white/10 bg-white/[0.07] text-white",
                winner && !isWinner && "opacity-40",
              )}
            >
              {n}
              {!sameMultiplier ? <span className="text-[8px] font-bold opacity-70">{o.multiplier}×</span> : null}
              {my > 0 ? (
                <span className="absolute -right-1 -top-1 rounded-full bg-emerald-500 px-1 text-[8px] font-bold leading-[14px] text-white">
                  {formatCompact(my)}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
