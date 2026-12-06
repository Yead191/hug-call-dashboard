import React from "react";
import { normalizeApiError } from "@/api/apiError";
import { useGetDashboardOverviewQuery } from "@/api/dashboardApi";
import {
  DashboardHeader,
  KpiStatCards,
  MonthlyOverviewChart,
  PendingActionsQueue,
} from "./components";
import { useDashboardAccess } from "./useDashboardAccess";

export const SuperAdminDashboard: React.FC = () => {
  const access = useDashboardAccess();
  const {
    data: overview,
    isLoading: isOverviewLoading,
    error: overviewError,
  } = useGetDashboardOverviewQuery(undefined, { skip: !access.kpis });

  return (
    <div className="space-y-6">
      <DashboardHeader />

      {access.kpis && (
        <KpiStatCards
          data={overview?.data}
          isLoading={isOverviewLoading}
          error={overviewError ? normalizeApiError(overviewError).message : undefined}
        />
      )}

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <MonthlyOverviewChart />
        </div>
        <div className="lg:col-span-4">
          <PendingActionsQueue />
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
