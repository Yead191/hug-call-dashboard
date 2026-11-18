import React from "react";
import { Link, useLocation } from "react-router-dom";
import { AppLogo } from "@/components/common/AppLogo";
import { ROUTES } from "@/routes/routePaths";

export const AgencyPendingPage: React.FC = () => {
  const location = useLocation();
  const state = (location.state as { email?: string; agencyName?: string } | null) || {};

  return (
    <div className="space-y-6 text-center">
      <div className="flex flex-col items-center space-y-1.5">
        <AppLogo size="lg" orientation="vertical" linkToDashboard={false} />
        <div className="pt-2 space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Email verified</h2>
          <p className="text-sm text-slate-300">
            {state.agencyName ? `${state.agencyName} is waiting for approval.` : "This agency is waiting for approval."}
          </p>
          <p className="text-xs text-slate-400 leading-relaxed">
            {state.email ? `${state.email} is verified.` : "The email is verified."} An admin still has to open the
            workspace. Sign-in stays closed until then. Passport and NID checks happen later, inside the workspace.
          </p>
        </div>
      </div>

      <Link
        to={ROUTES.LOGIN}
        className="inline-flex items-center justify-center w-full py-3 px-6 rounded-full bg-[#6DF8FB] text-[#130538] font-bold text-sm"
      >
        Back to sign in
      </Link>
    </div>
  );
};

export default AgencyPendingPage;
