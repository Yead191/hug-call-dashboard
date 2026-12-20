import type { GameOption, RecentResult } from "../types";
import { colorOf, selectionVehicleImage } from "../utils";
import { VehicleIcon } from "./VehicleIcon";

interface Props {
  results: RecentResult[];
  options: GameOption[];
}

/** Strip of the last winners, newest first. */
export function RecentResults({ results, options }: Props) {
  if (!results.length) return null;
  const byKey = new Map(options.map((o) => [o.key, o]));
  const latestResults = results.slice(0, 3);
  return (
    <div className="flex items-center gap-2 px-4">
      <span className="shrink-0 text-[10px] uppercase tracking-widest text-white/40">Last 3</span>
      <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
        {latestResults.map((r, i) => {
          const option = r.winner ? byKey.get(r.winner) : undefined;
          return (
            <div
              key={r.roundId}
              title={`#${r.roundNo} ${option?.name ?? r.winner ?? ""}`}
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${i === 0 ? "bg-cyan-300/15 ring-1 ring-cyan-300/70" : "bg-white/[0.08]"}`}
            >
              {r.winner ? (
                <VehicleIcon
                  kind={r.winner}
                  color={colorOf(r.winner, option?.color)}
                  image={selectionVehicleImage(r.winner, option?.image)}
                  className="h-6 w-7 object-contain"
                />
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
