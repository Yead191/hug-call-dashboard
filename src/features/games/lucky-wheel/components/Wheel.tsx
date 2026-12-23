import type { ReactNode } from "react";
import type { GameOption } from "../types";
import { cx, segmentColor } from "../utils";

interface Props {
  options: GameOption[];
  /** Clockwise rotation in degrees. */
  rotation: number;
  /** Highlights this segment (result screen). */
  winner?: string | null;
  spinning?: boolean;
  /** Content of the centre hub (countdown, "GO"...). */
  hub?: ReactNode;
  size?: number;
  className?: string;
}

const R = 92; // segment radius in the 200x200 viewBox
const BULBS = 16;

const point = (angleDeg: number, radius: number) => {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [radius * Math.cos(a), radius * Math.sin(a)];
};

const slicePath = (from: number, to: number) => {
  const [x1, y1] = point(from, R);
  const [x2, y2] = point(to, R);
  const large = to - from > 180 ? 1 : 0;
  return `M0 0 L${x1} ${y1} A${R} ${R} 0 ${large} 1 ${x2} ${y2} Z`;
};

/**
 * The wheel: equal segments clockwise from the top, the pointer fixed at the top. It only
 * draws; the game decides the rotation from the server's plan.
 */
export function Wheel({ options, rotation, winner, spinning, hub, size, className = "" }: Props) {
  const count = Math.max(1, options.length);
  const seg = 360 / count;
  return (
    <div className={`relative mx-auto ${className}`} style={size ? { width: size, height: size } : undefined}>
      {/* pointer */}
      <div className="absolute left-1/2 top-[-6px] z-20 -translate-x-1/2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">
        <svg width="30" height="36" viewBox="0 0 30 36">
          <path d="M15 34 L3 6 Q15 -2 27 6 Z" fill="#FFD54F" stroke="#B26A00" strokeWidth="2" />
          <circle cx="15" cy="9" r="3.5" fill="#B26A00" />
        </svg>
      </div>

      {/* rim with bulbs (does not rotate) */}
      <svg viewBox="-100 -100 200 200" className="absolute inset-0 h-full w-full">
        <circle r="99" fill="#3a1f86" />
        <circle r="95" fill="#2a1466" />
        {Array.from({ length: BULBS }, (_, i) => {
          const [x, y] = point(i * (360 / BULBS), 96.5);
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="2.2"
              fill={i % 2 ? "#FFF59D" : "#FFFFFF"}
              className={spinning ? "animate-[hg-blink_0.5s_ease-in-out_infinite]" : undefined}
              style={{ animationDelay: `${(i % 2) * 0.25}s` }}
            />
          );
        })}
      </svg>

      {/* segments (rotate) */}
      <div className="absolute inset-0" style={{ transform: `rotate(${rotation}deg)` }}>
        <svg viewBox="-100 -100 200 200" className="h-full w-full">
          {options.map((o, i) => {
            const from = i * seg;
            const mid = from + seg / 2;
            const isWinner = winner === o.key;
            const words = o.name.split(" ");
            const fontSize = o.name.length > 5 ? 8.5 : 13;
            return (
              <g key={o.key}>
                <path
                  d={slicePath(from, from + seg)}
                  fill={segmentColor(i, o.color)}
                  stroke="#1d0c47"
                  strokeWidth="1.2"
                  opacity={winner && !isWinner ? 0.45 : 1}
                />
                <g transform={`rotate(${mid}) translate(0 -64)`}>
                  <text
                    textAnchor="middle"
                    fontSize={fontSize}
                    fontWeight={900}
                    fill="#fff"
                    stroke="rgba(0,0,0,0.35)"
                    strokeWidth="0.6"
                    paintOrder="stroke"
                  >
                    {words.map((w, k) => (
                      <tspan key={k} x="0" dy={k === 0 ? (words.length > 1 ? -2 : 4) : fontSize}>
                        {w}
                      </tspan>
                    ))}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* hub */}
      <div
        className={cx(
          "absolute left-1/2 top-1/2 z-10 grid h-[30%] w-[30%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full",
          "border-4 border-[#FFD54F] bg-gradient-to-b from-[#3b1d8f] to-[#1d0c47] text-white shadow-[0_0_20px_rgba(0,0,0,0.6)]",
        )}
      >
        {hub}
      </div>
    </div>
  );
}
