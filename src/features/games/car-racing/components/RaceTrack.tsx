import type { GameOption, RacePlan } from "../types";
import { positionAt, raceTrackVehiclePosition, racingVehicleImage } from "../utils";

interface Props {
  options: GameOption[];
  plan: RacePlan | null;
  /** Race clock 0-1 (1 = finished). */
  t: number;
  /** On the result screen, hides the winner sprite and dims the others. */
  winner?: string | null;
  myOptions?: string[];
}

const LANE_ORDER = ["MOTORBIKE", "SPORTS_CAR", "JEEP", "SEDAN"];

/** Responsive SVG track and rear sprites based on the supplied game reference. */
export function RaceTrack({ options, plan, t, winner, myOptions = [] }: Props) {
  const laneOptions = [...options].sort((a, b) => {
    const aOrder = LANE_ORDER.indexOf(a.key.toUpperCase());
    const bOrder = LANE_ORDER.indexOf(b.key.toUpperCase());
    return (aOrder < 0 ? LANE_ORDER.length : aOrder) - (bOrder < 0 ? LANE_ORDER.length : bOrder);
  });
  const scroll = -Math.max(0, Math.min(1, t)) * 28;

  return (
    <div className="w-full px-3">
      <div className="relative isolate h-[clamp(240px,42vh,344px)] overflow-hidden rounded-[18px] border border-cyan-200/30 bg-[#170d3b] shadow-[0_14px_36px_rgba(4,0,20,0.42)]">
        <svg
          aria-label="Car racing track"
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 358 274"
          preserveAspectRatio="none"
          role="img"
        >
          <defs>
            <linearGradient id="race-sky" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#0f0729" />
              <stop offset="1" stopColor="#25145e" />
            </linearGradient>
            <linearGradient id="race-road" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#374151" />
              <stop offset="0.5" stopColor="#293244" />
              <stop offset="1" stopColor="#202737" />
            </linearGradient>
            <pattern id="race-checkers" width="16" height="16" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" fill="#f8fafc" />
              <rect x="8" y="8" width="8" height="8" fill="#f8fafc" />
              <rect x="8" width="8" height="8" fill="#111827" />
              <rect y="8" width="8" height="8" fill="#111827" />
            </pattern>
            <filter id="race-light-glow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect width="358" height="274" fill="url(#race-sky)" />
          <path d="M0 64 86 74 18 274H0Z" fill="#1d4ed8" />
          <path d="m358 64-86 10 68 200h18Z" fill="#1d4ed8" />
          <path d="m32 63 15-46 17 47Z" fill="#334b88" opacity=".8" />
          <path d="m294 64 17-47 15 46Z" fill="#334b88" opacity=".8" />

          <g fill="#28205d" stroke="#5141ad" strokeWidth="1.2">
            {[0, 1, 2, 3].map((row) => (
              <g key={row}>
                <ellipse cx="22" cy={120 + row * 13} rx="14" ry="7" />
                <ellipse cx="336" cy={120 + row * 13} rx="14" ry="7" />
              </g>
            ))}
          </g>
          <g fill="#facc15">
            <path d="m21 82 8 8-8 8h7l8-8-8-8Zm12 0 8 8-8 8h7l8-8-8-8Z" />
            <path d="m337 82-8 8 8 8h-7l-8-8 8-8Zm-12 0-8 8 8 8h-7l-8-8 8-8Z" />
          </g>

          <path d="M86 74H272L340 274H18Z" fill="url(#race-road)" />
          <path d="M86 74 18 274M272 74l68 200" fill="none" stroke="#f8fafc" strokeWidth="13" />
          <path
            d="M86 74 18 274M272 74l68 200"
            fill="none"
            stroke="#ef4444"
            strokeWidth="13"
            strokeDasharray="17 15"
            strokeDashoffset={scroll}
          />
          <path
            d="M86 74 18 274M272 74l68 200"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="1"
            opacity=".7"
          />

          {[1, 2, 3].map((lane) => {
            const fraction = lane / 4;
            const topX = 86 + fraction * (272 - 86);
            const bottomX = 18 + fraction * (340 - 18);
            return (
              <path
                key={lane}
                d={`M${topX} 74 ${bottomX} 274`}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="2"
                strokeDasharray="11 11"
                strokeDashoffset={scroll}
                opacity=".82"
              />
            );
          })}

          <path
            d="M82 88H276"
            stroke="#67f3ff"
            strokeWidth="2"
            opacity=".8"
            filter="url(#race-light-glow)"
          />
          <path d="M82 88H276" stroke="#f8fafc" strokeWidth="1" opacity=".85" />

          <rect x="78" y="14" width="8" height="64" rx="2" fill="#cbd5e1" />
          <rect x="272" y="14" width="8" height="64" rx="2" fill="#cbd5e1" />
          <rect
            x="82"
            y="14"
            width="194"
            height="17"
            rx="2"
            fill="url(#race-checkers)"
            stroke="#dbeafe"
            strokeWidth="1"
          />
          <rect
            x="132"
            y="34"
            width="94"
            height="18"
            rx="6"
            fill="#090d16"
            stroke="#374151"
            strokeWidth="1"
          />
          {[0, 1, 2, 3, 4].map((light) => (
            <circle
              key={light}
              cx={147 + light * 17}
              cy="43"
              r="4"
              fill="#22c55e"
              filter="url(#race-light-glow)"
            />
          ))}

          {laneOptions
            .map((option, index) => {
              const progress = plan ? positionAt(plan, option.key, winner ? 1 : t) : 0;
              const isWinner = winner === option.key;
              const position = raceTrackVehiclePosition(index, laneOptions.length, progress);
              const x = (position.left / 100) * 358;
              const y = 274 * (1 - position.bottom / 100);
              return {
                option,
                x,
                y,
                scale: position.scale,
                isWinner,
                myBet: myOptions.includes(option.key),
                image: racingVehicleImage(option.key, option.image),
              };
            })
            .sort((a, b) => a.y - b.y)
            .map(({ option, x, y, scale, isWinner, myBet, image }) => {
              if (winner && isWinner) return null;
              return (
                <g key={option.key} transform={`translate(${x} ${y}) scale(${scale})`}>
                  {image && (
                    <image
                      href={image}
                      x="-27"
                      y="-26"
                      width="54"
                      height="52"
                      preserveAspectRatio="xMidYMid meet"
                      opacity={winner ? 0.28 : 1}
                    />
                  )}
                  {myBet && !winner && (
                    <circle
                      cx="0"
                      cy="27"
                      r="3"
                      fill="#6ee7b7"
                      stroke="#064e3b"
                      strokeWidth="1"
                    />
                  )}
                </g>
              );
            })}
        </svg>
      </div>
    </div>
  );
}
