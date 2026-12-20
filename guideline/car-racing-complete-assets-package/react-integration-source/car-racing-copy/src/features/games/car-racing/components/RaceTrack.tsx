import type { GameOption, RacePlan } from "../types";
import { positionAt, racingVehicleImage } from "../utils";

interface Props {
  options: GameOption[];
  plan: RacePlan | null;
  t: number;
  winner?: string | null;
  myOptions?: string[];
}

const LANE_ORDER = ["MOTORBIKE", "SPORTS_CAR", "JEEP", "SEDAN"];

/** Responsive horizontal stadium track. Race positions remain driven by the server plan. */
export function RaceTrack({ options, plan, t, winner, myOptions = [] }: Props) {
  const laneOptions = [...options].sort((a, b) => {
    const ai = LANE_ORDER.indexOf(a.key.toUpperCase());
    const bi = LANE_ORDER.indexOf(b.key.toUpperCase());
    return (ai < 0 ? LANE_ORDER.length : ai) - (bi < 0 ? LANE_ORDER.length : bi);
  });

  return (
    <div className="w-full px-2 sm:px-3">
      <div className="relative isolate h-[clamp(228px,39vh,330px)] overflow-hidden rounded-[18px] border border-cyan-200/25 bg-[#10152b] shadow-[0_12px_32px_rgba(4,0,20,.38)]">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 600 320" preserveAspectRatio="none" role="img" aria-label="Full horizontal racing track with start and finish lines">
          <defs>
            <linearGradient id="cr-stadium-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#172b50" /><stop offset="1" stopColor="#090d20" />
            </linearGradient>
            <linearGradient id="cr-road-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#30394b" /><stop offset=".5" stopColor="#202a3b" /><stop offset="1" stopColor="#30394b" />
            </linearGradient>
            <pattern id="cr-checker" width="16" height="16" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" fill="#fff"/><rect x="8" y="8" width="8" height="8" fill="#fff"/>
              <rect x="8" width="8" height="8" fill="#111827"/><rect y="8" width="8" height="8" fill="#111827"/>
            </pattern>
          </defs>
          <rect width="600" height="320" fill="url(#cr-stadium-bg)"/>
          {/* Upper and lower spectator stands */}
          <path d="M0 0H600V76H0Z" fill="#1b2850"/>
          <path d="M0 244H600V320H0Z" fill="#1b2850"/>
          {[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19].map((n)=>(
            <g key={n}>
              <circle cx={12+n*30} cy="25" r="5" fill={n%3===0?"#fbbf24":n%3===1?"#67e8f9":"#f472b6"} opacity=".8"/>
              <circle cx={12+n*30} cy="54" r="5" fill={n%3===1?"#fbbf24":n%3===2?"#67e8f9":"#f472b6"} opacity=".72"/>
              <circle cx={12+n*30} cy="267" r="5" fill={n%3===2?"#fbbf24":n%3===0?"#67e8f9":"#f472b6"} opacity=".8"/>
              <circle cx={12+n*30} cy="296" r="5" fill={n%3===0?"#fbbf24":n%3===1?"#67e8f9":"#f472b6"} opacity=".72"/>
            </g>
          ))}
          <path d="M0 72H600V248H0Z" fill="url(#cr-road-bg)"/>
          <path d="M0 76H600M0 244H600" stroke="#e5e7eb" strokeWidth="5"/>
          <path d="M0 76H600M0 244H600" stroke="#ef4444" strokeWidth="3" strokeDasharray="13 10"/>
          {[1,2,3].map((n)=><path key={n} d={`M0 ${76+n*42}H600`} stroke="#dbeafe" strokeWidth="1.4" strokeDasharray="13 12" opacity=".65"/>)}
          <path d="M48 76V244" stroke="#f8fafc" strokeWidth="3" strokeDasharray="6 5"/>
          {/* Finish line and gantry */}
          <rect x="548" y="60" width="9" height="204" fill="#cbd5e1"/>
          <rect x="548" y="60" width="9" height="204" fill="url(#cr-checker)"/>
          <rect x="530" y="48" width="45" height="14" rx="3" fill="#101827" stroke="#94a3b8"/>
          <text x="552" y="58" textAnchor="middle" fontSize="7" fontWeight="800" fill="#fff">FINISH</text>
          {/* Stadium floodlights */}
          {[90,270,450].map((x)=><g key={x}><path d={`M${x} 69V38`} stroke="#94a3b8" strokeWidth="3"/><path d={`M${x-13} 38H${x+13}`} stroke="#cbd5e1" strokeWidth="4"/><circle cx={x} cy="38" r="17" fill="#dbeafe" opacity=".08"/><circle cx={x} cy="38" r="4" fill="#fef3c7"/></g>)}
        </svg>

        {laneOptions.map((option, index) => {
          const progress = plan ? positionAt(plan, option.key, winner ? 1 : t) : 0;
          const left = 8 + Math.max(0, Math.min(1, progress)) * 83;
          const top = 31 + index * 12.6;
          const image = racingVehicleImage(option.key, option.image);
          const mine = myOptions.includes(option.key);
          return (
            <div key={option.key} className="absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: `${left}%`, top: `${top}%`, width: "clamp(42px, 13%, 70px)", height: "clamp(34px, 11%, 58px)" }}>
              {mine && <span aria-hidden="true" className="absolute inset-[-5px] rounded-full border-[2px] border-cyan-300 shadow-[0_0_10px_rgba(103,232,249,.45)]" />}
              {image ? <img src={image} alt="" draggable={false} className="relative h-full w-full object-contain" /> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
