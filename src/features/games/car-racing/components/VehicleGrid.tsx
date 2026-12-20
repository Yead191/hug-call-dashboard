import type { GameOption, MyBet, Pool } from "../types";
import { colorOf, cx, formatCompact, selectionVehicleImage } from "../utils";
import { VehicleIcon } from "./VehicleIcon";

interface Props {
  options: GameOption[];
  selected: string | null;
  onSelect: (key: string) => void;
  pool: Pool;
  myBets: MyBet[];
  disabled?: boolean;
}

/** 2x2 vehicle picker using the supplied artwork while preserving live pool and bet totals. */
export function VehicleGrid({ options, selected, onSelect, pool, myBets, disabled }: Props) {
  return (
    <div className="mx-auto grid w-full max-w-2xl grid-cols-2 gap-2.5 px-3 sm:gap-3 sm:px-5">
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
              "relative flex h-[clamp(60px,10dvh,104px)] min-w-0 flex-col items-center overflow-hidden rounded-2xl border px-2 py-1.5 transition-all duration-200 sm:h-[clamp(68px,11dvh,116px)]",
              "active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100",
              isSelected
                ? "border-cyan-200 bg-[#55e8f1] text-[#12052d] shadow-[0_0_22px_rgba(75,232,241,0.35)]"
                : "border-white/[0.08] bg-[#32106d]/90 text-white shadow-[0_8px_24px_rgba(8,0,26,0.22)] hover:border-white/20",
            )}
          >
            <span
              className={cx(
                "absolute left-1.5 top-1.5 z-10 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold shadow-sm",
                isSelected ? "bg-[#1d0a4b] text-cyan-200" : "bg-amber-400 text-[#2a1600]",
              )}
            >
              {option.multiplier}×
            </span>
            {mine > 0 ? (
              <span className="absolute right-1.5 top-1.5 z-10 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[8px] font-bold text-white">
                Mine {formatCompact(mine)}
              </span>
            ) : null}

            <div className="flex h-[clamp(30px,5dvh,52px)] w-full shrink-0 items-center justify-center sm:h-[clamp(36px,5.5dvh,60px)]">
              <VehicleIcon
                kind={option.key}
                color={colorOf(option.key, option.color)}
                image={selectionVehicleImage(option.key, option.image)}
                className="h-full w-full object-contain transition-transform duration-200"
              />
            </div>
            <div className="flex min-w-0 max-w-full items-center gap-1.5">
              <span className="cr-display-font max-w-full truncate text-[10px] font-extrabold leading-tight">{option.name}</span>
              <span className={cx("shrink-0 text-[8px] leading-none", isSelected ? "text-[#130538]/65" : "text-white/55")}>
                Pool {formatCompact(total)}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
