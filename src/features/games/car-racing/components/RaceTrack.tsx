import type { GameOption, RacePlan } from "../types";
import { colorOf, cx, positionAt } from "../utils";
import { VehicleIcon } from "./VehicleIcon";

interface Props {
  options: GameOption[];
  plan: RacePlan | null;
  /** Race clock 0-1 (1 = finished). */
  t: number;
  /** Set on the result screen: dims the others and labels the winner. */
  winner?: string | null;
  myOptions?: string[];
}

const TRACK_H = 340; // px
const CAR_H = 64; // px, vehicle height on the track
// Room kept above the leading car at the finish, so the winner's name label stays visible.
const TOP_ROOM = 44;

/**
 * Vertical road, one lane per vehicle, racing bottom -> top. Positions come from the
 * server's race plan, so the winner always crosses the line first.
 */
export function RaceTrack({ options, plan, t, winner, myOptions = [] }: Props) {
  const racing = !!plan && t < 1 && !winner;
  return (
    <div className="px-4">
      <div style={{ height: TRACK_H }} className="relative overflow-hidden rounded-2xl border-4 border-[#3a1f86] bg-[#2b2f3a] shadow-inner">
        {/* curbs */}
        <div className="absolute inset-y-0 left-0 w-2 bg-[repeating-linear-gradient(180deg,#e53935_0_12px,#fff_12px_24px)]" />
        <div className="absolute inset-y-0 right-0 w-2 bg-[repeating-linear-gradient(180deg,#e53935_0_12px,#fff_12px_24px)]" />

        {/* finish line */}
        <div className="absolute inset-x-2 top-3 h-4 bg-[repeating-conic-gradient(#fff_0_25%,#111_0_50%)] bg-[length:16px_16px] opacity-90" />
        <div className="absolute inset-x-0 top-0 text-center text-[9px] font-bold tracking-[0.3em] text-white/70">FINISH</div>

        {/* lanes */}
        <div className="absolute inset-x-2 inset-y-0 flex">
          {options.map((option, i) => {
            const pos = plan ? positionAt(plan, option.key, winner ? 1 : t) : 0;
            const isWinner = !!winner && winner === option.key;
            const dimmed = !!winner && !isWinner;
            return (
              <div key={option.key} className="relative flex-1">
                {i > 0 ? (
                  <div
                    className={cx(
                      "absolute inset-y-0 left-0 w-[3px] bg-[repeating-linear-gradient(180deg,rgba(255,255,255,0.55)_0_24px,transparent_24px_48px)]",
                      racing && "animate-[cr-road_0.35s_linear_infinite]",
                    )}
                  />
                ) : null}

                <div
                  className="absolute left-1/2 -translate-x-1/2"
                  style={{ bottom: 8 + pos * (TRACK_H - CAR_H - TOP_ROOM - 16) }}
                >
                  {isWinner ? (
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#67f3ff] px-2 py-0.5 text-[11px] font-extrabold text-[#0b1638] shadow animate-[cr-pop_0.4s_ease-out]">
                      {option.name}
                    </div>
                  ) : null}
                  <VehicleIcon
                    kind={option.key}
                    color={colorOf(option.key, option.color)}
                    image={option.image}
                    dimmed={dimmed}
                    className={cx(
                      "h-16 w-9",
                      racing && "animate-[cr-shake_0.15s_linear_infinite]",
                      isWinner && "animate-[cr-glow_1s_ease-in-out_infinite]",
                    )}
                  />
                  {myOptions.includes(option.key) ? (
                    <div className="mx-auto mt-0.5 h-1.5 w-1.5 rounded-full bg-emerald-400" title="Your bet" />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        {winner ? <div className="pointer-events-none absolute inset-0 bg-black/25" /> : null}
      </div>

      {/* lane legend */}
      <div className="mt-1 flex px-2">
        {options.map((option) => (
          <div key={option.key} className="flex-1 truncate text-center text-[10px] text-white/50">
            {option.name}
          </div>
        ))}
      </div>
    </div>
  );
}
