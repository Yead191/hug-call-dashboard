import type { GameOption, SettledResult, TopWinner } from "../types";
import { colorOf, formatCoins } from "../utils";
import { VehicleIcon } from "./VehicleIcon";

interface Props {
  winner: GameOption;
  /** My result; null/undefined when I did not bet (or it has not arrived yet). */
  settled?: SettledResult | null;
  didBet: boolean;
  topWinners?: TopWinner[];
}

/** Result card over the dimmed track: You Win / Better Luck Next Time / winner only. */
export function ResultOverlay({ winner, settled, didBet, topWinners = [] }: Props) {
  const won = !!settled?.won;
  return (
    <div className="pointer-events-none absolute inset-x-6 top-24 z-10 flex flex-col items-center">
      <div className="pointer-events-auto w-full max-w-[300px] rounded-3xl border border-white/15 bg-[#1a0b45]/95 px-5 py-4 text-center shadow-2xl animate-[cr-pop_0.45s_ease-out]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/50">Winner</p>
        <div className="my-1 flex items-center justify-center gap-2">
          <VehicleIcon kind={winner.key} color={colorOf(winner.key, winner.color)} image={winner.image} className="h-10 w-6" />
          <span className="text-xl font-extrabold text-[#67f3ff]">{winner.name}</span>
          <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-extrabold text-[#2a1600]">{winner.multiplier}×</span>
        </div>

        {didBet ? (
          won ? (
            <>
              <p className="mt-2 text-3xl font-black text-amber-300 drop-shadow">You Win</p>
              <p className="text-2xl font-extrabold text-white">
                +{formatCoins(settled!.payout)} <span className="text-amber-300">◆</span>
              </p>
              <p className="text-xs text-white/50">
                Net +{formatCoins(settled!.payout - settled!.totalBet)}
              </p>
            </>
          ) : settled ? (
            <p className="mt-2 text-lg font-bold text-white/80">Better Luck Next Time</p>
          ) : (
            <p className="mt-2 text-sm text-white/50">Checking your result…</p>
          )
        ) : null}

        {topWinners.length ? (
          <div className="mt-3 border-t border-white/10 pt-2">
            <p className="mb-1 text-[10px] uppercase tracking-widest text-white/40">Top winners</p>
            <ul className="space-y-1">
              {topWinners.slice(0, 3).map((w, i) => (
                <li key={w.user?._id ?? i} className="flex items-center gap-2 text-left text-xs text-white/80">
                  {w.user?.image ? (
                    <img src={w.user.image} alt="" className="h-5 w-5 rounded-full object-cover" />
                  ) : (
                    <span className="h-5 w-5 rounded-full bg-white/20" />
                  )}
                  <span className="flex-1 truncate">{w.user?.name ?? "Player"}</span>
                  <span className="font-bold text-amber-300">+{formatCoins(w.payout)}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
