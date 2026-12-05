import type { ReactNode } from "react";
import "../games.css";

/** The sheet every game sits in: full height, at most 448px wide, purple gradient. */
export function GameShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`hg-no-select relative mx-auto flex h-full min-h-[640px] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-gradient-to-b from-[#1d0c47] via-[#240f58] to-[#1a0a40] text-white ${className}`}
    >
      {children}
    </div>
  );
}

export function EmptyState({ text }: { text: string }) {
  return <div className="grid flex-1 place-items-center px-6 text-center text-sm text-white/60">{text}</div>;
}

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-1/3 z-40 flex justify-center">
      <div className="rounded-full bg-black/80 px-4 py-2 text-sm font-semibold text-white shadow-lg animate-[hg-pop_0.25s_ease-out]">
        {message}
      </div>
    </div>
  );
}
