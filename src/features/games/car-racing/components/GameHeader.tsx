import { formatCoins } from "../utils";

interface Props {
  title?: string;
  playing: number;
  roundNo?: number;
  onRules?: () => void;
  onClose?: () => void;
}

export function GameHeader({ title = "Car Racing", playing, roundNo, onRules, onClose }: Props) {
  return (
    <div className="flex items-center justify-between px-4 pt-3 pb-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onRules}
          aria-label="Game rules"
          className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-sm font-bold text-white/80 active:scale-95"
        >
          ?
        </button>
        <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs text-white/80">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
          {formatCoins(playing)} playing
        </div>
      </div>

      <div className="text-center">
        <h1 className="text-lg font-extrabold tracking-wide text-white drop-shadow">{title}</h1>
        {roundNo ? <p className="text-[10px] uppercase tracking-widest text-white/40">Round #{roundNo}</p> : null}
      </div>

      <div className="flex w-[92px] justify-end">
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-lg leading-none text-white/80 active:scale-95"
          >
            ×
          </button>
        ) : null}
      </div>
    </div>
  );
}
