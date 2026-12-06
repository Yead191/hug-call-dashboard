import { baseApi } from "./baseApi";
import { ApiResponse } from "./api.types";

export interface DashboardOverview {
  totalUsers: number;
  totalHosts: number;
  totalAgencies: number;
  totalCoinsPurchased: number;
  totalPurchaseAmount: number;
}

export type MonthlyMetric = "revenue" | "coins" | "users";

export interface MonthlyOverview {
  year: number;
  metric: MonthlyMetric;
  labels: string[];
  data: number[];
  total: number;
}

export type PendingActionKey =
  | "hostVerification"
  | "withdrawalRequests"
  | "diamondBuyRequests"
  | "agencyApplications"
  | "reports";

export interface PendingActionItem {
  key: PendingActionKey;
  label: string;
  description: string;
  available: boolean;
  count: number | null;
}

export interface PendingActions {
  total: number;
  items: PendingActionItem[];
}

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardOverview: builder.query<ApiResponse<DashboardOverview>, void>({
      query: () => "/dashboard/overview",
    }),
    getDashboardMonthlyOverview: builder.query<
      ApiResponse<MonthlyOverview>,
      { year: number; metric: MonthlyMetric }
    >({
      query: ({ year, metric }) => ({
        url: "/dashboard/overview/monthly",
        params: { year, metric },
      }),
    }),
    getDashboardPendingActions: builder.query<
      ApiResponse<PendingActions>,
      void
    >({
      query: () => "/dashboard/overview/pending-actions",
    }),
  }),
});

export const {
  useGetDashboardOverviewQuery,
  useGetDashboardMonthlyOverviewQuery,
  useGetDashboardPendingActionsQuery,
} = dashboardApi;
