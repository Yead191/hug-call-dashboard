import React, { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { PageLoader } from "@/components/common/PageLoader";

export const AuthLayout: React.FC = () => {
  return (
    <div
      className="relative min-h-screen w-full flex flex-col justify-between items-center bg-cover bg-center bg-no-repeat overflow-x-hidden text-slate-100"
      style={{ backgroundImage: "url('/images/auth-bg.jpg')" }}
    >
      {/* Deep Theme Color Overlay & Ambient Lighting */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#130538]/94 via-[#1F1142]/88 to-[#0a031e]/96 backdrop-blur-[3px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(109,248,251,0.18),transparent)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_110%,rgba(167,139,250,0.15),transparent)] pointer-events-none" />

      {/* Top spacer to balance vertical alignment */}
      <div className="h-6 sm:h-10" />

      {/* Center Auth Card with Glassmorphic Glow */}
      <div className="relative z-10 w-full max-w-[540px] px-4 my-auto">
        {/* Ambient aura glow behind card */}
        <div className="absolute -inset-1.5 rounded-[2rem] bg-gradient-to-r from-[#6DF8FB]/25 via-[#A78BFA]/20 to-[#6DF8FB]/25 opacity-40 blur-xl pointer-events-none" />

        <div className="relative rounded-3xl border border-[#362168]/80 bg-[#1F1142]/90 backdrop-blur-2xl p-7 sm:p-9 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.85)] overflow-hidden">
          {/* Subtle cyan glow line along top card edge */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#6DF8FB] to-transparent" />

          <Suspense fallback={<PageLoader message="Loading security module..." />}>
            <Outlet />
          </Suspense>
        </div>
      </div>

      {/* Premium Minimal Footer */}
      <div className="relative z-10 text-center text-xs text-slate-400/80 py-4 px-4 w-full">
        <p>
          &copy; {new Date().getFullYear()} HugCall. All rights reserved. Enterprise Administration
          & Operations.
        </p>
      </div>
    </div>
  );
};

export default AuthLayout;
