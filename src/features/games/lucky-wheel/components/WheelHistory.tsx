import type { GameOption, RecentResult } from "../types";
import { segmentColor } from "../utils";

/** Strip of the last results (segment names), newest first. */
export function WheelHistory({ results, options }: { results: RecentResult[]; options: GameOption[] }) {
  if (!results.length) return null;
  const index = new Map(options.map((o, i) => [o.key, i]));
  return (
    <div className="flex items-center gap-2 px-4">
      <span className="shrink-0 text-[10px] uppercase tracking-widest text-white/40">Last</span>
      <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
        {results.map((r, i) => {
          const at = r.winner ? index.get(r.winner) : undefined;
          const option = at !== undefined ? options[at] : undefined;
          return (
            <span
              key={r.roundId}
              title={`#${r.roundNo}`}
              className={`shrink-0 whitespace-nowrap rounded-lg px-2 py-1 text-[11px] font-extrabold text-white ${i === 0 ? "ring-1 ring-[#67f3ff]" : ""}`}
              style={{ backgroundColor: at !== undefined ? segmentColor(at, option?.color) : "rgba(255,255,255,0.1)" }}
            >
              {option?.name ?? r.winner ?? "?"}
            </span>
          );
        })}
      </div>
    </div>
  );
}
