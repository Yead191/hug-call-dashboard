import type { CSSProperties } from "react";

interface Props {
  kind: string; // option key
  color: string;
  image?: string;
  className?: string;
  style?: CSSProperties;
  /** Dim the vehicle (losers on the result screen). */
  dimmed?: boolean;
}

/**
 * Top-down vehicle art (nose up, they race bottom -> top). Original vector shapes per key;
 * unknown keys get a generic car. A custom `image` URL replaces the art.
 */
export function VehicleIcon({ kind, color, image, className, style, dimmed }: Props) {
  const filter = dimmed ? "grayscale(0.8) brightness(0.45)" : undefined;
  if (image) {
    return <img src={image} alt={kind} className={className} style={{ ...style, filter }} draggable={false} />;
  }
  return (
    <svg viewBox="0 0 40 72" className={className} style={{ ...style, filter }} aria-label={kind} role="img">
      <defs>
        <linearGradient id={`body-${kind}`} x1="0" x2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.75" />
          <stop offset="0.5" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity="0.75" />
        </linearGradient>
      </defs>
      {shape(kind, `url(#body-${kind})`)}
    </svg>
  );
}

const glass = "#1b2a4a";
const tyre = "#111";
const light = "#fff6c2";

function shape(kind: string, body: string) {
  switch (kind) {
    case "MOTORBIKE":
      return (
        <g>
          <rect x="17" y="2" width="6" height="14" rx="3" fill={tyre} />
          <rect x="17" y="56" width="6" height="14" rx="3" fill={tyre} />
          <rect x="8" y="16" width="24" height="4" rx="2" fill="#333" />
          <path d="M14 18 Q20 12 26 18 L27 52 Q20 58 13 52 Z" fill={body} />
          <circle cx="20" cy="34" r="7" fill="#222" stroke="#fff" strokeOpacity="0.4" />
          <circle cx="20" cy="34" r="4" fill={glass} />
          <rect x="18.5" y="6" width="3" height="3" rx="1" fill={light} />
        </g>
      );
    case "JEEP":
      return (
        <g>
          <rect x="1" y="10" width="6" height="14" rx="2" fill={tyre} />
          <rect x="33" y="10" width="6" height="14" rx="2" fill={tyre} />
          <rect x="1" y="48" width="6" height="14" rx="2" fill={tyre} />
          <rect x="33" y="48" width="6" height="14" rx="2" fill={tyre} />
          <rect x="5" y="4" width="30" height="62" rx="4" fill={body} />
          <rect x="8" y="16" width="24" height="9" rx="1.5" fill={glass} />
          <rect x="8" y="28" width="24" height="24" rx="1" fill="#000" fillOpacity="0.18" />
          <line x1="8" y1="34" x2="32" y2="34" stroke="#000" strokeOpacity="0.35" strokeWidth="1.5" />
          <line x1="8" y1="44" x2="32" y2="44" stroke="#000" strokeOpacity="0.35" strokeWidth="1.5" />
          <circle cx="20" cy="66" r="5" fill={tyre} stroke="#555" strokeWidth="1.5" />
          <rect x="8" y="5" width="6" height="3" rx="1" fill={light} />
          <rect x="26" y="5" width="6" height="3" rx="1" fill={light} />
        </g>
      );
    case "SEDAN":
      return (
        <g>
          <rect x="2" y="12" width="5" height="12" rx="2" fill={tyre} />
          <rect x="33" y="12" width="5" height="12" rx="2" fill={tyre} />
          <rect x="2" y="48" width="5" height="12" rx="2" fill={tyre} />
          <rect x="33" y="48" width="5" height="12" rx="2" fill={tyre} />
          <path d="M8 10 Q8 3 20 3 Q32 3 32 10 L33 62 Q33 69 20 69 Q7 69 7 62 Z" fill={body} />
          <path d="M10 20 Q20 15 30 20 L29 28 L11 28 Z" fill={glass} />
          <rect x="11" y="30" width="18" height="16" rx="2" fill="#000" fillOpacity="0.15" />
          <path d="M11 50 L29 50 L30 57 Q20 61 10 57 Z" fill={glass} />
          <rect x="10" y="5" width="5" height="2.5" rx="1" fill={light} />
          <rect x="25" y="5" width="5" height="2.5" rx="1" fill={light} />
        </g>
      );
    case "SPORTS_CAR":
      return (
        <g>
          <rect x="1" y="12" width="6" height="12" rx="2" fill={tyre} />
          <rect x="33" y="12" width="6" height="12" rx="2" fill={tyre} />
          <rect x="1" y="46" width="6" height="14" rx="2" fill={tyre} />
          <rect x="33" y="46" width="6" height="14" rx="2" fill={tyre} />
          <path d="M14 2 Q20 0 26 2 L34 16 L35 60 Q35 66 20 66 Q5 66 5 60 L6 16 Z" fill={body} />
          <path d="M11 24 Q20 19 29 24 L28 34 L12 34 Z" fill={glass} />
          <rect x="12" y="36" width="16" height="12" rx="3" fill="#000" fillOpacity="0.2" />
          <rect x="18.5" y="4" width="3" height="58" fill="#fff" fillOpacity="0.55" />
          <rect x="3" y="64" width="34" height="5" rx="1.5" fill="#222" />
          <rect x="11" y="5" width="5" height="2.5" rx="1" fill={light} />
          <rect x="24" y="5" width="5" height="2.5" rx="1" fill={light} />
        </g>
      );
    default:
      return (
        <g>
          <rect x="2" y="12" width="5" height="12" rx="2" fill={tyre} />
          <rect x="33" y="12" width="5" height="12" rx="2" fill={tyre} />
          <rect x="2" y="48" width="5" height="12" rx="2" fill={tyre} />
          <rect x="33" y="48" width="5" height="12" rx="2" fill={tyre} />
          <rect x="7" y="4" width="26" height="64" rx="8" fill={body} />
          <rect x="10" y="18" width="20" height="10" rx="2" fill={glass} />
          <rect x="10" y="50" width="20" height="7" rx="2" fill={glass} />
        </g>
      );
  }
}
