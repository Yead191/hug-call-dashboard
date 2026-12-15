import { cx } from "../utils";

interface Props {
  seconds: number;
  label?: string;
}

/** Big betting countdown. At 0 it shows "Closing…" until the race starts. */
export function Countdown({ seconds, label = "Time for Bet" }: Props) {
  const urgent = seconds > 0 && seconds <= 10;
  const critical = seconds > 0 && seconds <= 3;
  return (
    <div className="flex flex-col items-center pb-2 pt-1">
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/55">{label}</p>
      {seconds > 0 ? (
        <span
          key={seconds}
          className={cx(
            "text-[68px] font-black tabular-nums leading-[0.95] drop-shadow-[0_3px_14px_rgba(0,0,0,0.38)]",
            "animate-[cr-tick_0.35s_ease-out]",
            critical ? "text-rose-300" : urgent ? "text-amber-200" : "text-white",
          )}
        >
          {seconds}
        </span>
      ) : (
        <span className="py-2 text-xl font-bold text-white/70">Closing…</span>
      )}
    </div>
  );
}
