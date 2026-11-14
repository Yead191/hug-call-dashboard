import React from "react";
import { Link } from "react-router-dom";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { ROUTES } from "@/routes/routePaths";

export const ForbiddenPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
      <div className="p-4 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 mb-6">
        <ShieldAlert className="w-12 h-12" />
      </div>
      <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">
        403 - Access Denied
      </h1>
      <p className="text-sm text-slate-400 max-w-md mb-8 leading-relaxed">
        You do not possess the required operational role or authorization permission to view this resource. Contact your platform administrator if you believe this is in error.
      </p>
      <Link
        to={ROUTES.DASHBOARD}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2A1A50] hover:bg-[#362168] text-[#6DF8FB] border border-[#362168] text-sm font-semibold transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Dashboard
      </Link>
    </div>
  );
};

export default ForbiddenPage;
