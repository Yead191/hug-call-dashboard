import { LogOut } from "lucide-react";
import { lazy } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "../routePaths";
const DashboardRouter = lazy(() => import("@/features/dashboard/pages/DashboardRouter"));

export function DashboardHomeRoute() {
  const { user, hasAdminPermission, logout } = useAuth();
  const navigate = useNavigate();

  if (user?.role === "SUB_ADMIN") {
    if (!user.permissions?.length) {
      return (
        <div className="grid min-h-[65vh] place-items-center">
          <section className="max-w-md rounded-2xl border border-[#362168] bg-[#1F1142] p-7 text-center shadow-xl">
            <h1 className="text-lg font-bold text-white">No pages assigned</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              You have no pages assigned. Contact the administrator.
            </p>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate(ROUTES.LOGIN, { replace: true });
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-bold text-[#130538] hover:bg-cyan-200"
            >
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </section>
        </div>
      );
    }
    if (!hasAdminPermission("DASHBOARD")) {
      return <NoDashboardAssigned />;
    }
  }

  return <DashboardRouter />;
}

function NoDashboardAssigned() {
  const { firstAllowedAdminRoute } = useAuth();
  return firstAllowedAdminRoute
    ? <Navigate to={firstAllowedAdminRoute} replace />
    : <Navigate to={ROUTES.FORBIDDEN} replace />;
}
