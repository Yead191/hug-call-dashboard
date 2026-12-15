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
  submitLabel?: string;
  hint?: string | null;
  controlsDisabled?: boolean;
}

/** (−) amount (+) stepper and the Play Now button. */
export function BetControls({
  amount,
  step,
  min,
  max,
  onChange,
  onBet,
  canBet,
  submitting,
  submitLabel = "Play Now",
  hint,
  controlsDisabled = false,
}: Props) {
  const controlsLocked = controlsDisabled || submitting;
  const dec = () => onChange(Math.max(min, amount - step));
  const inc = () => onChange(Math.min(Math.max(min, max), amount + step));
  return (
    <div className="px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2">
      <div className="flex items-center gap-2">
        <div className={`flex min-w-0 flex-1 items-center rounded-full border border-white/[0.08] bg-[#2c0c62] p-1 ${controlsDisabled ? "opacity-55" : ""}`}>
          <StepButton label="−" onClick={dec} disabled={amount <= min || controlsLocked} />
          <div className="flex-1 text-center">
            <span className="text-[15px] font-extrabold tabular-nums text-white">{formatCoins(amount)}</span>
            <span className="ml-1 text-[11px] text-cyan-200">◆</span>
          </div>
          <StepButton label="+" onClick={inc} disabled={amount + step > max || controlsLocked} />
        </div>

        <button
          type="button"
          onClick={onBet}
          disabled={!canBet || submitting}
          className={cx(
            "h-12 min-w-[112px] rounded-full px-5 text-sm font-extrabold transition-all",
            "bg-[#56eaf1] text-[#10042d] shadow-[0_4px_0_#1498a9]",
            "active:translate-y-[2px] active:shadow-[0_2px_0_#1498a9]",
            "disabled:from-white/20 disabled:to-white/10 disabled:text-white/40 disabled:shadow-none disabled:active:translate-y-0",
            "disabled:bg-white/10",
          )}
        >
          {submitting ? "…" : submitLabel}
        </button>
      </div>
      <p className="mt-1 h-4 truncate text-center text-[10px] text-white/45">{hint ?? ""}</p>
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
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#5515a0] text-xl font-bold leading-none text-white active:scale-90 disabled:opacity-40"
    >
      {label}
    </button>
  );
}
