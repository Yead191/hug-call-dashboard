import { CircleHelp, UsersRound, Volume2, VolumeX, X } from "lucide-react";
import { formatCoins } from "../utils";

interface Props {
  title?: string;
  playing: number;
  roundNo?: number;
  connectionStatus?: "connecting" | "connected" | "disconnected";
  soundMuted?: boolean;
  soundBlocked?: boolean;
  soundUnavailable?: boolean;
  onRules?: () => void;
  onToggleSound?: () => void;
  onClose?: () => void;
}

export function GameHeader({
  title = "Car Racing",
  playing,
  roundNo,
  connectionStatus = "connected",
  soundMuted = false,
  soundBlocked = false,
  soundUnavailable = false,
  onRules,
  onToggleSound,
  onClose,
}: Props) {
  return (
    <header className="flex items-center justify-between gap-3 px-4 pb-2 pt-3">
      <div className="min-w-0">
        <h1 className="truncate text-[17px] font-extrabold tracking-tight text-white">{title}</h1>
        {roundNo !== undefined && (
          <p className="mt-0.5 truncate text-[9px] font-semibold uppercase tracking-[0.16em] text-white/40">
            Round #{formatCoins(roundNo)}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.08] px-2.5 py-1.5 text-[10px] font-semibold text-white/80">
          <span
            aria-label={
              connectionStatus === "connected"
                ? "Live connection"
                : connectionStatus === "connecting"
                  ? "Connecting"
                  : "Reconnecting"
            }
            title={
              connectionStatus === "connected"
                ? "Live connection"
                : connectionStatus === "connecting"
                  ? "Connecting"
                  : "Reconnecting"
            }
            className={`h-1.5 w-1.5 rounded-full ${
              connectionStatus === "connected"
                ? "bg-emerald-400 shadow-[0_0_6px_#34d399]"
                : "bg-amber-300 animate-pulse"
            }`}
          />
          <UsersRound className="h-3 w-3 text-cyan-200" />
          {formatCoins(playing)} playing
        </span>
        <button
          type="button"
          onClick={onToggleSound}
          disabled={soundUnavailable}
          aria-label={
            soundUnavailable
              ? "Game sound unavailable"
              : soundBlocked
                ? "Enable game sound"
                : soundMuted
                  ? "Unmute game sound"
                  : "Mute game sound"
          }
          aria-pressed={!soundMuted && !soundBlocked && !soundUnavailable}
          title={
            soundUnavailable
              ? "Audio is not available in this browser"
              : soundBlocked
                ? "Tap to enable game sound"
                : soundMuted
                  ? "Unmute game sound"
                  : "Mute game sound"
          }
          className="grid h-7 w-7 place-items-center rounded-full border border-white/10 bg-white/[0.08] text-white/75 transition-colors hover:bg-white/15 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {!soundMuted && !soundUnavailable ? (
            <Volume2 className="h-4 w-4 text-cyan-200" />
          ) : (
            <VolumeX className="h-4 w-4" />
          )}
        </button>
        <button
          type="button"
          onClick={onRules}
          aria-label="Game rules"
          className="grid h-7 w-7 place-items-center rounded-full border border-white/10 bg-white/[0.08] text-white/75 transition-colors hover:bg-white/15 active:scale-95"
        >
          <CircleHelp className="h-4 w-4" />
        </button>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close game"
            className="grid h-7 w-7 place-items-center rounded-full border border-white/10 bg-white/[0.08] text-white/75 transition-colors hover:bg-white/15 active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </header>
  );
}
