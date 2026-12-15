import { cx, formatCoins } from "../utils";

interface Props {
  amount: number;
  step: number;
  min: number;
  max: number; // already limited by balance and round limits
  onChange: (amount: number) => void;
  onBet: () => void;
  canBet: boolean;
  submitting?: boolean;
  hint?: string | null;
}

/** (−) amount (+) stepper and the Play Now button. */
export function BetControls({ amount, step, min, max, onChange, onBet, canBet, submitting, hint }: Props) {
  const dec = () => onChange(Math.max(min, amount - step));
  const inc = () => onChange(Math.min(Math.max(min, max), amount + step));
  return (
    <div className="px-4">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 items-center rounded-full bg-black/30 p-1">
          <StepButton label="−" onClick={dec} disabled={amount <= min || submitting} />
          <div className="flex-1 text-center">
            <span className="text-lg font-extrabold tabular-nums text-white">{formatCoins(amount)}</span>
            <span className="ml-1 text-xs text-amber-300">◆</span>
          </div>
          <StepButton label="+" onClick={inc} disabled={amount + step > max || submitting} />
        </div>

        <button
          type="button"
          onClick={onBet}
          disabled={!canBet || submitting}
          className={cx(
            "h-12 min-w-[112px] rounded-full px-5 text-base font-extrabold transition-all",
            "bg-gradient-to-b from-[#ffd54f] to-[#ff9800] text-[#3b1d00] shadow-[0_4px_0_#b26a00]",
            "active:translate-y-[2px] active:shadow-[0_2px_0_#b26a00]",
            "disabled:from-white/20 disabled:to-white/10 disabled:text-white/40 disabled:shadow-none disabled:active:translate-y-0",
          )}
        >
          {submitting ? "…" : "Play Now"}
        </button>
      </div>
      <p className="mt-1.5 h-4 text-center text-[11px] text-white/45">{hint ?? ""}</p>
    </div>
  );
}

function StepButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label === "+" ? "Increase bet" : "Decrease bet"}
      className="grid h-10 w-10 place-items-center rounded-full bg-[#5b2fd6] text-2xl font-bold leading-none text-white active:scale-90 disabled:opacity-40"
    >
      {label}
    </button>
  );
}
