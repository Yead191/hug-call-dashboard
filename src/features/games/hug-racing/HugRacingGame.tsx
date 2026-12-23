import { useEffect, useRef } from "react";
import { mountHugRacing } from "./engine";
import { HUG_RACING_MARKUP } from "./markup";
import "./hug-racing.css";

export function HugRacingGame() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.innerHTML = HUG_RACING_MARKUP;
    const dispose = mountHugRacing(root);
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
