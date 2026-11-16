import React from "react";

export interface PageLoaderProps {
  message?: string;
  className?: string;
  fullscreen?: boolean;
}

export const PageLoader: React.FC<PageLoaderProps> = ({
  message = "Loading platform...",
  className = "",
  fullscreen = false,
}) => {
  const wrapperClass = fullscreen
    ? "fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0D0325]"
    : `min-h-[60vh] flex flex-col items-center justify-center p-6 ${className}`;

  return (
    <div className={wrapperClass}>
      <style>{`
        @keyframes flame-breathe {
          0%, 100% { transform: scale(1);    filter: drop-shadow(0 0 12px #FF6B2B99) drop-shadow(0 0 28px #FF4D0066); }
          50%       { transform: scale(1.18); filter: drop-shadow(0 0 24px #FF8C42cc) drop-shadow(0 0 52px #FF6B2B88); }
        }
        @keyframes ring-spin-cw {
          from { transform: rotate(0deg);   }
          to   { transform: rotate(360deg); }
        }
        @keyframes ring-spin-ccw {
          from { transform: rotate(0deg);    }
          to   { transform: rotate(-360deg); }
        }
        @keyframes glow-pulse {
          0%, 100% { opacity: 0.35; transform: scale(0.95); }
          50%       { opacity: 0.65; transform: scale(1.05); }
        }
        @keyframes dot-orbit {
          from { transform: rotate(0deg) translateX(44px) rotate(0deg); }
          to   { transform: rotate(360deg) translateX(44px) rotate(-360deg); }
        }
        @keyframes dot-orbit-rev {
          from { transform: rotate(180deg) translateX(44px) rotate(-180deg); }
          to   { transform: rotate(540deg) translateX(44px) rotate(-540deg); }
        }
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0);   }
        }
        @keyframes shimmer-text {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes ellipsis {
          0%   { content: ".";   }
          33%  { content: "..";  }
          66%  { content: "..."; }
          100% { content: ".";   }
        }
        .loader-dots::after {
          content: "...";
          animation: ellipsis 1.4s infinite;
          display: inline-block;
          width: 1.2em;
          text-align: left;
        }
      `}</style>

      {/* Outer ambient glow blob */}
      <div
        className="absolute rounded-full"
        style={{
          width: 220,
          height: 220,
          background: "radial-gradient(circle, #FF6B2B22 0%, #6D28D900 70%)",
          animation: "glow-pulse 2.4s ease-in-out infinite",
        }}
      />

      {/* Spinner rings + logo stack */}
      <div
        className="relative flex items-center justify-center"
        style={{ width: 120, height: 120 }}
      >
        {/* Outermost ring — slow CW */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            border: "1.5px solid transparent",
            borderTopColor: "#FF6B2B55",
            borderRightColor: "#FF6B2B22",
            animation: "ring-spin-cw 3s linear infinite",
          }}
        />

        {/* Middle ring — medium CCW */}
        <div
          className="absolute rounded-full"
          style={{
            inset: 10,
            border: "2px solid transparent",
            borderTopColor: "#6DF8FB",
            borderLeftColor: "#6DF8FB44",
            animation: "ring-spin-ccw 1.8s linear infinite",
          }}
        />

        {/* Inner ring — fast CW */}
        <div
          className="absolute rounded-full"
          style={{
            inset: 24,
            border: "1.5px solid transparent",
            borderTopColor: "#FF8C4288",
            animation: "ring-spin-cw 1.2s linear infinite",
          }}
        />

        {/* Orbiting dot 1 — cyan */}
        <div
          className="absolute"
          style={{
            width: 7,
            height: 7,
            top: "50%",
            left: "50%",
            marginTop: -3.5,
            marginLeft: -3.5,
            animation: "dot-orbit 1.8s linear infinite",
          }}
        >
          <div
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "#6DF8FB",
              boxShadow: "0 0 8px #6DF8FB",
            }}
          />
        </div>

        {/* Orbiting dot 2 — orange, opposite phase */}
        <div
          className="absolute"
          style={{
            width: 5,
            height: 5,
            top: "50%",
            left: "50%",
            marginTop: -2.5,
            marginLeft: -2.5,
            animation: "dot-orbit-rev 2.6s linear infinite",
          }}
        >
          <div
            style={{
              width: 5,
              height: 5,
              borderRadius: "50%",
              background: "#FF8C42",
              boxShadow: "0 0 7px #FF8C42cc",
            }}
          />
        </div>

        {/* Logo — flame breathe */}
        <div
          className="relative z-10 flex items-center justify-center select-none"
          style={{
            animation: "flame-breathe 2.4s ease-in-out infinite",
          }}
        >
          <img
            src="/logo.png"
            alt="Hug Call"
            style={{ width: 44, height: 44, objectFit: "contain" }}
            draggable={false}
          />
        </div>
      </div>

      {/* Brand name + message */}
      {/* <div
        className="mt-7 flex flex-col items-center gap-1.5"
        style={{ animation: "fade-up 0.6s ease-out 0.2s both" }}
      >
        <span
          className="text-sm font-black tracking-[0.25em] uppercase"
          style={{
            background: "linear-gradient(90deg, #FF6B2B, #FF8C42, #6DF8FB, #FF6B2B)",
            backgroundSize: "200% auto",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            animation: "shimmer-text 2.8s linear infinite",
          }}
        >
          Hug Call
        </span>

        <p className="text-[11px] font-medium text-slate-500 tracking-widest loader-dots">
          {message.replace(/\.*$/, "")}
        </p>
      </div> */}
    </div>
  );
};

export default PageLoader;
