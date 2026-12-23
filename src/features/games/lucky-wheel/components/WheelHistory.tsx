import type { GameOption, RecentResult } from "../types";
import { segmentColor } from "../utils";

/** Latest 5 wheel results, newest first. */
export function WheelHistory({ results, options }: { results: RecentResult[]; options: GameOption[] }) {
  const latest = results.slice(0, 5);
  const index = new Map(options.map((o, i) => [o.key, i]));

  if (!latest.length) {
    return <p className="lucky-wheel-history-empty">No results yet.</p>;
  }

  return (
    <ul className="lucky-wheel-history-list">
      {latest.map((result) => {
        const at = result.winner ? index.get(result.winner) : undefined;
        const option = at !== undefined ? options[at] : undefined;
        const multiplier = result.multiplier ?? option?.multiplier;
        return (
          <li key={result.roundId} className="lucky-wheel-history-row">
            <span
              className="lucky-wheel-history-dot"
              style={{ backgroundColor: at !== undefined ? segmentColor(at, option?.color) : "rgba(255,255,255,0.18)" }}
            />
            <span className="lucky-wheel-history-name">{option?.name ?? result.winner ?? "Unknown"}</span>
            <strong>{multiplier != null ? `${multiplier}x` : "—"}</strong>
          </li>
        );
      })}
    </ul>
  );
}
