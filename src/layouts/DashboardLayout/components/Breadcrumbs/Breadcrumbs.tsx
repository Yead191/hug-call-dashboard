import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import { ROUTES } from "@/routes/routePaths";

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const pathnames = location.pathname.split("/").filter((x) => x);

  const formatSegment = (segment: string) => {
    return segment
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <nav className="flex items-center text-xs text-slate-400 py-1" aria-label="Breadcrumb">
      <Link
        to={ROUTES.DASHBOARD}
        className="flex items-center text-slate-400 hover:text-[#6DF8FB] transition-colors"
      >
        <Home className="w-3.5 h-3.5" />
      </Link>

      {pathnames.map((value, index) => {
        const to = `/${pathnames.slice(0, index + 1).join("/")}`;
        const isLast = index === pathnames.length - 1;

        return (
          <div key={to} className="flex items-center">
            <ChevronRight className="w-3.5 h-3.5 mx-1.5 text-slate-600 shrink-0" />
            {isLast ? (
              <span className="font-semibold text-slate-200 truncate max-w-[200px]">
                {formatSegment(value)}
              </span>
            ) : (
              <Link
                to={to}
                className="text-slate-400 hover:text-white transition-colors truncate max-w-[150px]"
              >
                {formatSegment(value)}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;
