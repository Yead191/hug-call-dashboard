import { baseApi } from "./baseApi";
import { ApiResponse } from "./api.types";

export interface SuperAdminMetrics {
  totalUsers: number;
  activeUsers: number;
  totalHosts: number;
  activeStreams: number;
  diamondSalesMinor: number;
  pendingWithdrawalsCount: number;
  pendingWithdrawalsAmountMinor: number;
  pendingBuyRequestsCount: number;
  openReportsCount: number;
}

export interface DashboardOverview {
  totalUsers: number;
  totalHosts: number;
  totalAgencies: number;
  totalCoinsPurchased: number;
  totalPurchaseAmount: number;
}

export interface AdminMetrics {
  managedUsers: number;
  hostsAwaitingVerification: number;
  activeStreams: number;
  openModerationReports: number;
  pendingReviews: number;
  pendingBuyRequestsCount: number;
  activeBansCount: number;
}

export interface AgencyMetrics {
  agencyHostsCount: number;
  activeHosts: number;
  agencyEarningsMinor: number;
  commissionSummaryMinor: number;
  diamondsSold: number;
  pendingSettlementMinor: number;
  topHostName: string;
  topHostDiamonds: number;
}

export interface DashboardChartsData {
  revenueTrend: Array<{ date: string; revenue: number; diamonds: number }>;
  streamActivity: Array<{ time: string; streams: number; viewers: number }>;
}

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardOverview: builder.query<ApiResponse<DashboardOverview>, void>({
      query: () => "/dashboard/overview",
    }),
    getDashboardMetrics: builder.query<
      ApiResponse<SuperAdminMetrics | AdminMetrics | AgencyMetrics>,
      { role: string; agencyId?: string }
    >({
      query: ({ role, agencyId }) => ({
        url: "/dashboard/metrics",
        params: { role, agencyId },
      }),
    }),
    getDashboardCharts: builder.query<ApiResponse<DashboardChartsData>, void>({
      query: () => "/dashboard/charts",
    }),
  }),
});

export const {
  useGetDashboardOverviewQuery,
  useGetDashboardMetricsQuery,
  useGetDashboardChartsQuery,
} = dashboardApi;
