import type { CSSProperties } from "react";
import type { GameOption, RacePlan } from "../types";
import { colorOf, cx, positionAt, raceTrackVehiclePosition, racingVehicleImage } from "../utils";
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

/**
 * Renders the supplied perspective track and rear-facing vehicles. Race positions continue
 * to come exclusively from the server plan so presentation cannot affect the winner.
 */
export function RaceTrack({ options, plan, t, winner, myOptions = [] }: Props) {
  const racing = !!plan && t < 1 && !winner;

  return (
    <div className="px-3">
      <div
        style={{ height: "clamp(230px, 36vh, 344px)" }}
        className="relative isolate overflow-hidden rounded-[22px] border border-white/15 bg-[#130638] shadow-[0_14px_36px_rgba(4,0,20,0.42)]"
      >
        <img
          src="/games/car-racing/car-racing-bg.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#10052b]/5 via-transparent to-[#10052b]/15" />
        {winner && <div className="absolute inset-0 bg-[#0b0320]/20" />}

        {options.map((option, index) => {
          const progress = plan ? positionAt(plan, option.key, winner ? 1 : t) : 0;
          const isWinner = winner === option.key;
          const position = raceTrackVehiclePosition(index, options.length, progress);
          const style: CSSProperties = {
            left: `${position.left}%`,
            bottom: `${position.bottom}%`,
          };

          return (
            <div
              key={option.key}
              className="absolute z-10 -translate-x-1/2"
              style={style}
            >
              {isWinner && (
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-cyan-100/70 bg-cyan-300 px-2.5 py-1 text-[10px] font-black text-[#11052f] shadow-lg animate-[cr-pop_0.4s_ease-out]">
                  {option.name}
                </div>
              )}
              <div
                style={{
                  transform: `scale(${position.scale})`,
                  transformOrigin: "center bottom",
                }}
              >
                <VehicleIcon
                  kind={option.key}
                  color={colorOf(option.key, option.color)}
                  image={racingVehicleImage(option.key, option.image)}
                  dimmed={!!winner && !isWinner}
                  className={cx(
                    "h-[54px] w-[58px] object-contain drop-shadow-[0_5px_5px_rgba(0,0,0,0.6)]",
                    racing && "animate-[cr-shake_0.15s_linear_infinite]",
                    isWinner && "animate-[cr-glow_1s_ease-in-out_infinite]",
                  )}
                />
              </div>
              {myOptions.includes(option.key) && (
                <span
                  className="mx-auto mt-0.5 block h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_rgba(110,255,190,0.9)]"
                  title="Your bet"
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-1.5 flex px-2">
        {options.map((option) => (
          <div
            key={option.key}
            className="flex-1 truncate text-center text-[9px] font-semibold text-white/55"
          >
            {option.name}
          </div>
        ))}
      </div>
    </div>
  );
}
