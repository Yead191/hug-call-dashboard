import type { GameOption, MyBet, Pool } from "../types";
import { colorOf, cx, formatCompact } from "../utils";
import { VehicleIcon } from "./VehicleIcon";

interface Props {
  options: GameOption[];
  selected: string | null;
  onSelect: (key: string) => void;
  pool: Pool;
  myBets: MyBet[];
  disabled?: boolean;
}

/** 2x2 (or 2xN) vehicle picker. The selected card turns cyan. */
export function VehicleGrid({ options, selected, onSelect, pool, myBets, disabled }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 px-4">
      {options.map((option) => {
        const isSelected = selected === option.key;
        const mine = myBets.filter((b) => b.option === option.key).reduce((sum, b) => sum + b.amount, 0);
        const total = pool[option.key]?.amount ?? 0;
        return (
          <button
            key={option.key}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(option.key)}
            aria-pressed={isSelected}
            className={cx(
              "relative flex flex-col items-center rounded-2xl border px-2 pt-2 pb-2.5 transition-all duration-150",
              "active:scale-[0.97] disabled:opacity-60 disabled:active:scale-100",
              isSelected
                ? "border-[#67f3ff] bg-[#67f3ff] text-[#0b1638] shadow-[0_0_18px_rgba(103,243,255,0.55)]"
                : "border-white/10 bg-white/[0.07] text-white",
            )}
          >
            <span
              className={cx(
                "absolute left-2 top-2 rounded-full px-2 py-0.5 text-xs font-extrabold",
                isSelected ? "bg-[#0b1638] text-[#67f3ff]" : "bg-amber-400 text-[#2a1600]",
              )}
            >
              {option.multiplier}×
            </span>
            {mine > 0 ? (
              <span className="absolute right-2 top-2 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white">
                Mine {formatCompact(mine)}
              </span>
            ) : null}

            <VehicleIcon
              kind={option.key}
              color={colorOf(option.key, option.color)}
              image={option.image}
              className="mt-4 h-14 w-8"
            />
            <span className="mt-1 text-sm font-bold">{option.name}</span>
            <span className={cx("text-[11px]", isSelected ? "text-[#0b1638]/70" : "text-white/50")}>
              Pool {formatCompact(total)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
