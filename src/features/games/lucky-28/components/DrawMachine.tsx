import type { DrawPlan, GameOption } from "../types";
import { drawAt, numberOf } from "../utils";
import { NumberBall } from "./NumberBall";

interface Props {
  options: GameOption[];
  plan: DrawPlan;
  winner: string;
  /** Draw clock 0-1. */
  t: number;
  myOptions?: string[];
}

/**
 * The lottery machine while the round runs: balls tumble in the dome, the decoys drop one by
 * one, and the winning number comes out last. Follows the server's plan, so it always ends on
 * the real winner.
 */
export function DrawMachine({ options, plan, winner, t, myOptions = [] }: Props) {
  const { shown, current, isWinner } = drawAt(plan, winner, t);
  const byKey = new Map(options.map((o) => [o.key, o]));
  const num = (key: string) => numberOf(key, byKey.get(key)?.name);
  const tumbling = [...plan.decoys, winner].slice(0, 6);
  const mine = myOptions.includes(current);

  return (
    <div className="flex flex-col items-center gap-3 px-4">
      {/* dome */}
      <div className="relative h-40 w-40 overflow-hidden rounded-full border-4 border-white/25 bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.25),rgba(255,255,255,0.03)_60%)] shadow-[inset_0_0_30px_rgba(0,0,0,0.5)]">
        {tumbling.map((key, i) => (
          <span
            key={key}
            className="absolute animate-[hg-tumble_0.9s_linear_infinite]"
            style={{ left: `${18 + (i % 3) * 26}%`, top: `${30 + Math.floor(i / 3) * 28}%`, animationDelay: `${i * 0.13}s` }}
          >
            <NumberBall n={num(key)} size="sm" />
          </span>
        ))}
      </div>

      {/* ball on show */}
      <div className="flex flex-col items-center">
        <span key={current} className="animate-[hg-drop_0.45s_ease-out]">
          <NumberBall n={num(current)} size="lg" glow={isWinner} />
        </span>
        <p className="mt-1 h-4 text-xs font-bold text-white/70">
          {isWinner ? "Lucky number!" : "Drawing…"} {mine ? <span className="text-emerald-300">· yours</span> : null}
        </p>
      </div>

      {/* tray */}
      <div className="flex min-h-[28px] flex-wrap justify-center gap-1.5">
        {shown.map((key) => (
          <NumberBall key={key} n={num(key)} size="sm" dim />
        ))}
      </div>
    </div>
  );
}
