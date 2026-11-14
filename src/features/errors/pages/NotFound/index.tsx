import React from "react";
import { Link } from "react-router-dom";
import { Compass, ArrowLeft } from "lucide-react";
import { ROUTES } from "@/routes/routePaths";

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
      <div className="p-4 rounded-full bg-[#2A1A50] text-[#6DF8FB] border border-[#362168] mb-6">
        <Compass className="w-12 h-12" />
      </div>
      <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">
        404 - Page Not Found
      </h1>
      <p className="text-sm text-slate-400 max-w-md mb-8 leading-relaxed">
        The route or view you are attempting to access does not exist or has been relocated within the HugCall administrative architecture.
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

export default NotFoundPage;
