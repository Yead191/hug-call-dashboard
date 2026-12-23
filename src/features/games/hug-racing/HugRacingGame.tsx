import { useEffect, useRef } from "react";
import { mountHugRacing } from "./engine";
import { HUG_RACING_MARKUP } from "./markup";
import type { GameStateSnapshot } from "@/features/games/game.types";
import type { RecentResult } from "@/features/games/shared/types";
import "./hug-racing.css";

export interface HugRacingLiveView {
  snapshot: GameStateSnapshot;
  results: RecentResult[];
  canBet: boolean;
}

export interface HugRacingLiveController {
  canBet: boolean;
  getView: () => HugRacingLiveView | null;
  subscribe: (listener: (view: HugRacingLiveView) => void) => () => void;
  placeBet: (option: string, amount: number) => Promise<{ ok: boolean; message?: string }>;
}

export function HugRacingGame({ live }: { live?: HugRacingLiveController }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef(live);
  liveRef.current = live;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.innerHTML = HUG_RACING_MARKUP;
    const dispose = mountHugRacing(root, liveRef.current);
    return () => {
      dispose?.();
      root.innerHTML = "";
    };
  }, []);

  return (
    <div className="hug-racing-page">
      <div ref={rootRef} className="hug-racing-container" data-testid="hug-racing-container" />
    </div>
  );
}

export default HugRacingGame;
