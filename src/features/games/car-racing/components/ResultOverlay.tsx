import { Sparkles } from "lucide-react";
import type { GameOption, SettledResult } from "../types";
import { formatCoins, selectionVehicleImage } from "../utils";
import { VehicleIcon } from "./VehicleIcon";

interface Props {
  winner: GameOption;
  settled?: SettledResult | null;
  didBet: boolean;
}

const CONFETTI_COLORS = ["#34d399", "#facc15", "#67e8f9", "#c4b5fd", "#f472b6"];

export function ResultOverlay({ winner, settled, didBet }: Props) {
  const image = selectionVehicleImage(winner.key, winner.image);
  const result = didBet ? (settled ? (settled.won ? "won" : "lost") : "pending") : "spectator";
  const resultLabel = {
    won: "YOU WON",
    lost: "NO WIN THIS ROUND",
    pending: "RESULT CONFIRMING",
    spectator: "ROUND WINNER",
  }[result];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none absolute inset-3 z-20 overflow-hidden rounded-xl border bg-[#100820]/70 ${
        result === "won"
          ? "border-emerald-200/50 shadow-[0_0_30px_rgba(16,185,129,0.2)]"
          : result === "lost"
            ? "border-rose-200/30"
            : "border-white/15"
      }`}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[#0c0718]/65 via-[#100820]/35 to-[#090516]/85" />

      {result === "won" && (
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          {Array.from({ length: 12 }, (_, index) => (
            <span
              key={index}
              className="cr-result-confetti absolute top-[18%] h-2 w-1 rounded-full"
              style={{
                left: `${8 + ((index * 37) % 84)}%`,
                backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
                animationDelay: `${(index % 6) * 70}ms`,
              }}
            />
          ))}
        </div>
      )}

      <div className="absolute inset-x-0 top-[8%] flex flex-col items-center text-center">
        <span
          className={`cr-result-enter inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-extrabold tracking-[0.16em] ${
            result === "won"
              ? "border-emerald-200/30 bg-emerald-300/15 text-emerald-100"
              : result === "lost"
                ? "border-rose-200/25 bg-rose-300/10 text-rose-100"
                : "border-cyan-200/25 bg-cyan-300/10 text-cyan-100"
          }`}
        >
          {result === "won" && <Sparkles className="h-3 w-3" aria-hidden="true" />}
          {resultLabel}
        </span>
        <h2 className="cr-result-enter mt-1.5 text-lg font-black tracking-tight text-white drop-shadow-lg">
          {winner.name}
        </h2>
      </div>

      <div className="absolute left-1/2 top-[40%] grid h-[27%] w-[30%] -translate-x-1/2 -translate-y-1/2 place-items-center">
        {result === "won" && (
          <span
            aria-hidden="true"
            className="cr-result-win-glow absolute h-[82%] w-[82%] rounded-full bg-emerald-300/30 blur-xl"
          />
        )}
        {image ? (
          <img
            src={image}
            alt={winner.name}
            className={`relative z-10 max-h-full max-w-full object-contain drop-shadow-[0_0_16px_rgba(168,85,247,0.55)] ${
              result === "won"
                ? "cr-result-enter"
                : result === "lost"
                  ? "cr-result-loss-shake opacity-80 saturate-75"
                  : ""
            }`}
          />
        ) : (
          <VehicleIcon
            kind={winner.key}
            color={winner.color ?? "#7C4DFF"}
            className="relative z-10 max-h-full max-w-full object-contain"
          />
        )}
      </div>

      <div
        className={`cr-result-enter absolute inset-x-[5%] bottom-[5%] rounded-2xl border px-3 py-2.5 text-center backdrop-blur-md ${
          result === "won"
            ? "border-emerald-100/20 bg-[linear-gradient(135deg,rgba(6,78,59,0.82),rgba(15,23,42,0.9))]"
            : result === "lost"
              ? "border-rose-100/15 bg-[linear-gradient(135deg,rgba(76,5,25,0.7),rgba(15,23,42,0.9))]"
              : "border-white/10 bg-[#100820]/85"
        }`}
      >
        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/55">
          Winning Vehicle
        </p>
        <div className="mt-0.5 flex items-center justify-center gap-2">
          <span className="text-sm font-extrabold text-white">{winner.name}</span>
          <span className="rounded-full border border-amber-200/40 bg-amber-300/15 px-2 py-0.5 text-xs font-black text-amber-100">
            {winner.multiplier}×
          </span>
        </div>

        {result === "won" && settled && (
          <div className="mt-1.5 border-t border-white/10 pt-1.5">
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-100/70">
              Total payout
            </p>
            <p className="text-lg font-black leading-tight text-emerald-200">
              +{formatCoins(settled.payout)} <span className="text-sm">◆</span>
            </p>
            <p className="text-[9px] font-medium text-white/60">
              Net win +{formatCoins(settled.payout - settled.totalBet)} ◆
            </p>
          </div>
        )}

        {result === "lost" && settled && (
          <p className="mt-1.5 border-t border-white/10 pt-1.5 text-[10px] font-semibold text-rose-100/85">
            Better luck next time · Bet {formatCoins(settled.totalBet)} ◆
          </p>
        )}

        {result === "pending" && (
          <p className="mt-1.5 border-t border-white/10 pt-1.5 text-[10px] text-white/65">
            Checking your result…
          </p>
        )}
      </div>
    </div>
  );
}
