import type { GameRules } from "../types";
import { colorOf, formatCoins } from "../utils";
import { VehicleIcon } from "./VehicleIcon";

interface Props {
  open: boolean;
  rules: GameRules;
  onClose: () => void;
}

/** Payouts, chances, limits and timings, published before any bet (fair-play rule). */
export function RulesModal({ open, rules, onClose }: Props) {
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-30 flex items-end bg-black/60" onClick={onClose}>
      <div
        className="max-h-[85%] w-full overflow-y-auto rounded-t-3xl bg-[#1d0c47] px-5 pt-4 pb-6 text-white animate-[cr-pop_0.3s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold">How to play</h2>
          <button type="button" onClick={onClose} aria-label="Close rules" className="text-2xl leading-none text-white/60">
            ×
          </button>
        </div>

        <ol className="mb-4 list-decimal space-y-1 pl-5 text-sm text-white/80">
          <li>Pick the vehicle you think will win and choose your amount.</li>
          <li>Tap Play Now before the {rules.bettingSeconds}s countdown ends. You can bet more than once.</li>
          <li>The race runs about {rules.runningSeconds}s. If your vehicle wins, you get bet × multiplier.</li>
          <li>Winnings are added to your balance automatically.</li>
        </ol>

        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-widest text-white/40">
              <th className="py-1">Vehicle</th>
              <th className="py-1 text-right">Payout</th>
              <th className="py-1 text-right">Chance</th>
            </tr>
          </thead>
          <tbody>
            {rules.options.map((o) => (
              <tr key={o.key} className="border-t border-white/10">
                <td className="flex items-center gap-2 py-2">
                  <VehicleIcon kind={o.key} color={colorOf(o.key, o.color)} image={o.image} className="h-8 w-5" />
                  {o.name}
                </td>
                <td className="py-2 text-right font-bold text-amber-300">{o.multiplier}×</td>
                <td className="py-2 text-right">{o.probability}%</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-white/70">
          <Info label="Min bet" value={formatCoins(rules.minBet)} />
          <Info label="Max bet" value={formatCoins(rules.maxBet)} />
          <Info label="Max per round" value={formatCoins(rules.maxBetPerRound)} />
          <Info label="Round" value={`${rules.bettingSeconds + rules.runningSeconds + rules.resultSeconds}s`} />
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-white/45">
          Every result is decided by the server and is provably fair: the round's seed hash is shown before betting and
          the seed is revealed after the race, so anyone can check the winner.
        </p>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/[0.06] px-3 py-2">
      <p className="text-[10px] uppercase tracking-widest text-white/40">{label}</p>
      <p className="font-bold text-white">{value}</p>
    </div>
  );
}
