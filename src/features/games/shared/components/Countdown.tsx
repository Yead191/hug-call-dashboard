import { cx } from "../utils";

interface Props {
  seconds: number;
  label?: string;
}

/** Big betting countdown. At 0 it shows "Closing…" until the server moves the round on. */
export function Countdown({ seconds, label = "Time for Bet" }: Props) {
  const urgent = seconds > 0 && seconds <= 3;
  return (
    <div className="flex flex-col items-center py-1">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">{label}</p>
      {seconds > 0 ? (
        <span
          key={seconds}
          className={cx(
            "text-5xl font-black tabular-nums leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]",
            "animate-[hg-tick_0.35s_ease-out]",
            urgent ? "text-rose-400" : "text-white",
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
