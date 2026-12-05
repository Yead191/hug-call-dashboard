import { ballColor, cx } from "../utils";

interface Props {
  n: number;
  size?: "sm" | "md" | "lg";
  dim?: boolean;
  glow?: boolean;
  className?: string;
}

const SIZES = { sm: "h-7 w-7 text-[11px]", md: "h-10 w-10 text-sm", lg: "h-20 w-20 text-3xl" };

/** A glossy lottery ball with its number. */
export function NumberBall({ n, size = "md", dim, glow, className }: Props) {
  return (
    <span
      className={cx(
        "relative grid shrink-0 place-items-center rounded-full font-black text-[#1b1b1b] shadow-[inset_-3px_-4px_8px_rgba(0,0,0,0.35)]",
        SIZES[size],
        dim && "opacity-40",
        glow && "animate-[hg-glow_1s_ease-in-out_infinite]",
        className,
      )}
      style={{ background: `radial-gradient(circle at 32% 28%, #ffffff 0 18%, ${ballColor(n)} 60%)` }}
    >
      <span className="grid h-[62%] w-[62%] place-items-center rounded-full bg-white/90">{n}</span>
    </span>
  );
}
