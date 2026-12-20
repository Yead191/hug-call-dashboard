import { lazy, Suspense } from "react";
import type { RaceTrackProps } from "./RaceTrackScene";

const RaceTrackScene = lazy(async () => {
  const module = await import("./RaceTrackScene");
  return { default: module.RaceTrack };
});

function TrackLoading() {
  return (
    <div
      className="cr-race-track relative isolate w-full overflow-hidden rounded-[20px] border border-cyan-100/20 bg-[#080b18] shadow-[0_18px_48px_rgba(0,0,0,.48)]"
      role="status"
      aria-label="Preparing live race track"
    >
      <div className="absolute inset-x-[9%] inset-y-[10%] rounded-[45%] border-x-2 border-cyan-100/20 bg-[#161d31]/90">
        <div className="absolute inset-y-0 left-1/4 border-l border-dashed border-white/15" />
        <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-white/15" />
        <div className="absolute inset-y-0 left-3/4 border-l border-dashed border-white/15" />
        <div className="absolute inset-x-0 top-[15%] border-t border-dashed border-cyan-100/20" />
        <div className="absolute inset-x-0 top-[85%] border-t border-dashed border-cyan-100/20" />
        <span className="absolute inset-0 grid place-items-center text-[9px] font-black uppercase tracking-[.2em] text-cyan-100/70">
          Preparing live circuit
        </span>
      </div>
    </div>
  );
}

export function RaceTrack(props: RaceTrackProps) {
  return (
    <Suspense fallback={<TrackLoading />}>
      <RaceTrackScene {...props} />
    </Suspense>
  );
}
