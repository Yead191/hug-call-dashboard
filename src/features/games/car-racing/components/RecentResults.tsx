import type { GameOption, RecentResult } from "../types";
import { colorOf } from "../utils";
import { VehicleIcon } from "./VehicleIcon";

interface Props {
  results: RecentResult[];
  options: GameOption[];
}

/** Strip of the last winners, newest first. */
export function RecentResults({ results, options }: Props) {
  if (!results.length) return null;
  const byKey = new Map(options.map((o) => [o.key, o]));
  return (
    <div className="flex items-center gap-2 px-4">
      <span className="shrink-0 text-[10px] uppercase tracking-widest text-white/40">Last</span>
      <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
        {results.map((r, i) => {
          const option = r.winner ? byKey.get(r.winner) : undefined;
          return (
            <div
              key={r.roundId}
              title={`#${r.roundNo} ${option?.name ?? r.winner ?? ""}`}
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${i === 0 ? "bg-white/20 ring-1 ring-[#67f3ff]" : "bg-white/10"}`}
            >
              {r.winner ? (
                <VehicleIcon kind={r.winner} color={colorOf(r.winner, option?.color)} image={option?.image} className="h-6 w-3.5" />
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
