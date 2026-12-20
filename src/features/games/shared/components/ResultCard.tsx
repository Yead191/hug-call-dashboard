import type { ReactNode } from "react";
import type { SettledResult, TopWinner } from "../types";
import { formatCoins } from "../utils";
import { getImageUrl } from "@/lib/getImageUrl";

interface Props {
  /** What won: an icon + name, a wheel segment, a number ball... */
  winner: ReactNode;
  /** My result; null/undefined when I did not bet (or it has not arrived yet). */
  settled?: SettledResult | null;
  didBet: boolean;
  topWinners?: TopWinner[];
  /** Shown instead of "Better Luck Next Time" (e.g. "Try Again"). */
  loseText?: string;
  className?: string;
}

/** Result card: winner, then You Win / Better Luck Next Time, then the top winners. */
export function ResultCard({ winner, settled, didBet, topWinners = [], loseText = "Better Luck Next Time", className = "" }: Props) {
  const won = !!settled && settled.payout > 0;
  return (
    <div
      className={`w-full max-w-[300px] rounded-3xl border border-white/15 bg-[#1a0b45]/95 px-5 py-4 text-center shadow-2xl animate-[hg-pop_0.45s_ease-out] ${className}`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/50">Result</p>
      <div className="my-1 flex items-center justify-center gap-2">{winner}</div>

      {didBet ? (
        won ? (
          <>
            <p className="mt-2 text-3xl font-black text-amber-300 drop-shadow">You Win</p>
            <p className="text-2xl font-extrabold text-white">
              +{formatCoins(settled!.payout)} <span className="text-amber-300">◆</span>
            </p>
            <p className="text-xs text-white/50">
              {settled!.payout >= settled!.totalBet
                ? `Net +${formatCoins(settled!.payout - settled!.totalBet)}`
                : `Net −${formatCoins(settled!.totalBet - settled!.payout)}`}
            </p>
          </>
        ) : settled ? (
          <p className="mt-2 text-lg font-bold text-white/80">{loseText}</p>
        ) : (
          <p className="mt-2 text-sm text-white/50">Checking your result…</p>
        )
      ) : null}

      <TopWinners winners={topWinners} />
    </div>
  );
}

export function TopWinners({ winners }: { winners: TopWinner[] }) {
  if (!winners.length) return null;
  return (
    <div className="mt-3 border-t border-white/10 pt-2">
      <p className="mb-1 text-[10px] uppercase tracking-widest text-white/40">Top winners</p>
      <ul className="space-y-1">
        {winners.slice(0, 3).map((w, i) => (
          <li key={w.user?._id ?? i} className="flex items-center gap-2 text-left text-xs text-white/80">
            {w.user?.image ? (
              <img src={getImageUrl(w.user.image)} alt="" className="h-5 w-5 rounded-full object-cover" />
            ) : (
              <span className="h-5 w-5 rounded-full bg-white/20" />
            )}
            <span className="flex-1 truncate">{w.user?.name ?? "Player"}</span>
            <span className="font-bold text-amber-300">+{formatCoins(w.payout)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
