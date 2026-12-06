import React, { useState } from "react";
import { normalizeApiError } from "@/api/apiError";
import { useGetDashboardOverviewQuery } from "@/api/dashboardApi";
import {
  DashboardHeader,
  KpiStatCards,
  PlatformRevenueSection,
  RecentActivityFeed,
  TopAgenciesTable,
  PendingActionsQueue,
  PlatformActivityBar,
} from "./components";
import { useDashboardAccess } from "./useDashboardAccess";

export const SuperAdminDashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState("7d");
  const access = useDashboardAccess();
  const {
    data: overview,
    isLoading: isOverviewLoading,
    error: overviewError,
  } = useGetDashboardOverviewQuery(undefined, { skip: !access.kpis });
  const showMiddle = access.revenue || access.activity;
  const showLower = access.agencies || access.pending;

  return (
    <div className="space-y-6">
      <DashboardHeader
        timeRange={timeRange}
        onTimeRangeChange={setTimeRange}
      />

      {access.kpis && (
        <KpiStatCards
          data={overview?.data}
          isLoading={isOverviewLoading}
          error={overviewError ? normalizeApiError(overviewError).message : undefined}
        />
      )}

      {showMiddle && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {access.revenue && (
            <div className={access.activity ? "lg:col-span-8" : "lg:col-span-12"}>
              <PlatformRevenueSection />
            </div>
          )}
           {access.pending && (
            <div className={access.agencies ? "lg:col-span-4" : "lg:col-span-12"}>
              <PendingActionsQueue />
            </div>
          )}
          {/* {access.activity && (
            <div className={access.revenue ? "lg:col-span-4" : "lg:col-span-12"}>
              <RecentActivityFeed />
            </div>
          )} */}
        </div>
      )}

      {showLower && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* {access.agencies && (
            <div className={access.pending ? "lg:col-span-7" : "lg:col-span-12"}>
              <TopAgenciesTable />
            </div>
          )} */}
          {/* {access.pending && (
            <div className={access.agencies ? "lg:col-span-5" : "lg:col-span-12"}>
              <PendingActionsQueue />
            </div>
          )} */}
        </div>
      )}

      {access.platform && <PlatformActivityBar />}
    </div>
  );
};

export default SuperAdminDashboard;
