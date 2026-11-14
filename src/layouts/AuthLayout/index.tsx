import React, { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { AppLogo } from "@/components/common/AppLogo";
import { PageLoader } from "@/components/common/PageLoader";

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-[#130538] text-slate-100 p-4 sm:p-8">
      {/* Top Bar */}
      <div className="flex items-center justify-between max-w-6xl w-full mx-auto">
        <AppLogo size="md" linkToDashboard={false} />
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#1F1142] text-[#6DF8FB] border border-[#362168]">
          Operations Portal
        </span>
      </div>

      {/* Center Auth Card */}
      <div className="w-full max-w-md mx-auto my-8">
        <div className="rounded-2xl border border-[#362168] bg-[#1F1142] p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#6DF8FB] to-transparent" />
          <Suspense fallback={<PageLoader message="Loading security module..." />}>
            <Outlet />
          </Suspense>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-slate-500 py-4 max-w-6xl w-full mx-auto">
        <p>
          &copy; {new Date().getFullYear()} HugCall. All rights reserved. Enterprise Administration
          & Operations.
        </p>
      </div>
    </div>
  );
};

export default AuthLayout;
