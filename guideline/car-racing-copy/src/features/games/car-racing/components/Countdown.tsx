import { cx } from "../utils";

interface Props {
  seconds: number;
  label?: string;
}

/** Large, clean Tektur countdown. No neon or fire treatment. */
export function Countdown({ seconds, label = "Time for Bet" }: Props) {
  return (
    <div className="flex flex-col items-center pb-2 pt-1">
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/55">{label}</p>
      {seconds > 0 ? (
        <span
          key={seconds}
          className={cx("cr-countdown-font text-[58px] font-black tabular-nums leading-[0.95] text-white", "animate-[cr-tick_0.35s_ease-out]")}
        >
          {seconds}
        </span>
      ) : (
        <span className="cr-countdown-font py-2 text-xl font-bold text-white/70">Closing…</span>
      )}
    </div>
  );
}
