import React, { useState } from "react";
import {
  DashboardHeader,
  KpiStatCards,
  PlatformRevenueSection,
  RecentActivityFeed,
  TopAgenciesTable,
  PendingActionsQueue,
  PlatformActivityBar,
} from "./components";

export const SuperAdminDashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState("7d");

  return (
    <div className="space-y-6">
      {/* 1. Header Greeting & Range Filter */}
      <DashboardHeader
        timeRange={timeRange}
        onTimeRangeChange={setTimeRange}
      />

      {/* 2. Top KPI Metric Cards (Total Users, Active Hosts, Diamonds, Agencies) */}
      <KpiStatCards />

      {/* 3. Middle Section: Platform Revenue (Bar + Donut) & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8">
          <PlatformRevenueSection />
        </div>
        <div className="lg:col-span-4">
          <RecentActivityFeed />
        </div>
      </div>

      {/* 4. Lower Section: Top Agencies Table & Pending Actions Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7">
          <TopAgenciesTable />
        </div>
        <div className="lg:col-span-5">
          <PendingActionsQueue />
        </div>
      </div>

      {/* 5. Bottom Section: Live Platform Activity Telemetry */}
      <PlatformActivityBar />
    </div>
  );
};

export default SuperAdminDashboard;
