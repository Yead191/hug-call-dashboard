import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "../routePaths";

export const PublicOnlyRoute: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="Checking your session"
        className="min-h-screen bg-[#130538] flex flex-col"
      >
        <span className="sr-only">Checking your session</span>
        <div className="flex flex-1 items-center justify-center p-4">
          <div className="w-full max-w-[540px] rounded-3xl border border-[#362168]/80 bg-[#1F1142]/90 p-7 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.85)] sm:p-9">
            <div className="animate-pulse space-y-6">
              <div className="flex flex-col items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-slate-700/70" />
                <div className="h-5 w-44 rounded bg-slate-700/70" />
                <div className="h-3 w-60 max-w-full rounded bg-slate-700/50" />
              </div>

              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <div className="h-3 w-24 rounded bg-slate-700/60" />
                  <div className="h-10 w-full rounded-full bg-slate-700/50" />
                </div>
                <div className="space-y-2">
                  <div className="h-3 w-16 rounded bg-slate-700/60" />
                  <div className="h-10 w-full rounded-full bg-slate-700/50" />
                </div>
                <div className="h-4 w-44 rounded bg-slate-700/50" />
                <div className="h-11 w-full rounded-full bg-cyan-300/30" />
              </div>

              <div className="mx-auto h-3 w-48 rounded bg-slate-700/50" />
            </div>
          </div>
        </div>
        <div className="h-12" />
      </div>
    );
  }

  if (isAuthenticated) {
    // Redirect to state.from if safe, otherwise default to /dashboard
    const origin = (location.state as { from?: string })?.from;
    const destination = origin && origin.startsWith("/") ? origin : ROUTES.DASHBOARD;
    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
};

export default PublicOnlyRoute;
