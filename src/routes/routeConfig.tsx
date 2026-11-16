/* eslint-disable react-refresh/only-export-components */
import { lazy } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { ROUTES } from "./routePaths";

// Layouts
import { AuthLayout } from "@/layouts/AuthLayout";
import { DashboardLayout } from "@/layouts/DashboardLayout";

// Route Guards
import { ProtectedRoute } from "./guards/ProtectedRoute";
import { PublicOnlyRoute } from "./guards/PublicOnlyRoute";
import { RoleGuard } from "./guards/RoleGuard";
import { AdminListPage, AdminDetailsPage } from "@/features/admins";

// Pages
const LoginPage = lazy(() => import("@/features/auth/pages/Login"));
const ForgotPasswordPage = lazy(() => import("@/features/auth/pages/ForgotPassword"));
const VerifyOtpPage = lazy(() => import("@/features/auth/pages/VerifyOtp"));
const ResetPasswordPage = lazy(() => import("@/features/auth/pages/ResetPassword"));
const DashboardRouter = lazy(() => import("@/features/dashboard/pages/DashboardRouter"));

const UserListPage = lazy(() => import("@/features/users"));
const UserDetailsPage = lazy(() =>
  import("@/features/users").then((m) => ({ default: m.UserDetailsPage }))
);
const HostListPage = lazy(() => import("@/features/hosts"));
const HostDetailsPage = lazy(() =>
  import("@/features/hosts").then((m) => ({ default: m.HostDetailsPage }))
);
const AgencyListPage = lazy(() => import("@/features/agencies"));
const AgencyDetailsPage = lazy(() =>
  import("@/features/agencies").then((m) => ({ default: m.AgencyDetailsPage }))
);
const WithdrawalListPage = lazy(() => import("@/features/withdrawals/pages/WithdrawalList"));
const ReportListPage = lazy(() => import("@/features/reports/pages/ReportList"));
const BuyRequestListPage = lazy(() => import("@/features/buy-requests/pages/BuyRequestList"));
const LiveStreamListPage = lazy(() => import("@/features/live-streams/pages/LiveStreamList"));
const LiveStreamDetailsPage = lazy(() => import("@/features/live-streams/pages/LiveStreamDetails"));
const DiamondPackageListPage = lazy(
  () => import("@/features/diamond-packages/pages/DiamondPackageList")
);
const VerificationQueuePage = lazy(() => import("@/features/verification"));

const PartyRoomListPage = lazy(() => import("@/features/party-rooms/pages/PartyRoomList"));
const PartyRoomDetailsPage = lazy(() => import("@/features/party-rooms/pages/PartyRoomDetails"));
const GameListPage = lazy(() => import("@/features/games/pages/GameList"));
const BanListPage = lazy(() => import("@/features/bans/pages/BanList"));
const SuspensionListPage = lazy(() => import("@/features/suspensions/pages/SuspensionList"));
const AgencyHostListPage = lazy(() => import("@/features/agency/pages/HostManagement"));
const EarningsOverviewPage = lazy(() => import("@/features/agency/pages/EarningsCommissions"));
const DiamondSalesPage = lazy(() => import("@/features/agency/pages/DiamondsSell"));
const HelpCenterPage = lazy(() => import("@/features/agency/pages/HelpCenter"));
const TermsConditionsPage = lazy(() => import("@/features/agency/pages/TermsConditions"));
const AuditLogListPage = lazy(() => import("@/features/audit-logs/pages/AuditLogList"));
const PlatformSettingsPage = lazy(() => import("@/features/settings/pages/PlatformSettings"));
const AccountSettingsPage = lazy(() => import("@/features/settings/pages/AccountSettings"));
const ProfileSettingsPage = lazy(() => import("@/features/settings/pages/ProfileSettings"));

const ForbiddenPage = lazy(() => import("@/features/errors/pages/Forbidden"));
const NotFoundPage = lazy(() => import("@/features/errors/pages/NotFound"));

export const router = createBrowserRouter([
  // Public Authentication Routes
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: ROUTES.LOGIN, element: <LoginPage /> },
          { path: ROUTES.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
          { path: ROUTES.VERIFY_OTP, element: <VerifyOtpPage /> },
          { path: ROUTES.RESET_PASSWORD, element: <ResetPasswordPage /> },
          { path: ROUTES.RESET_ACCOUNT, element: <ResetPasswordPage /> },
        ],
      },
    ],
  },

  // Protected Dashboard Workspace
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          // Root index redirects to /dashboard
          { index: true, element: <Navigate to={ROUTES.DASHBOARD} replace /> },
          { path: ROUTES.DASHBOARD, element: <DashboardRouter /> },

          // Platform Control (Super Admin)
          {
            element: <RoleGuard allowedRoles={["SUPER_ADMIN"]} />,
            children: [
              { path: ROUTES.ADMINS, element: <AdminListPage /> },
              { path: "/admins/:id", element: <AdminDetailsPage /> },
              { path: ROUTES.AGENCIES, element: <AgencyListPage /> },
              { path: "/agencies/:id", element: <AgencyDetailsPage /> },
              { path: ROUTES.DIAMOND_PACKAGES, element: <DiamondPackageListPage /> },
              { path: ROUTES.REPORTS, element: <ReportListPage /> },
              { path: ROUTES.AUDIT_LOGS, element: <AuditLogListPage /> },
            ],
          },

          // User & Host Management (Super Admin & Admin)
          {
            element: <RoleGuard allowedRoles={["SUPER_ADMIN", "ADMIN"]} />,
            children: [
              { path: ROUTES.USERS, element: <UserListPage /> },
              { path: "/users/:id", element: <UserDetailsPage /> },
              { path: ROUTES.HOSTS, element: <HostListPage /> },
              { path: "/hosts/:id", element: <HostDetailsPage /> },
              { path: ROUTES.LIVE_STREAMS, element: <LiveStreamListPage /> },
              { path: "/live-streams/:id", element: <LiveStreamDetailsPage /> },
              { path: ROUTES.PARTY_ROOMS, element: <PartyRoomListPage /> },
              { path: "/party-rooms/:id", element: <PartyRoomDetailsPage /> },
              { path: ROUTES.GAMES, element: <GameListPage /> },
              { path: ROUTES.BUY_REQUESTS, element: <BuyRequestListPage /> },
              { path: ROUTES.WITHDRAWALS, element: <WithdrawalListPage /> },
              { path: ROUTES.BANS, element: <BanListPage /> },
            ],
          },

          // Admin Operations
          {
            element: <RoleGuard allowedRoles={["SUPER_ADMIN", "ADMIN"]} />,
            children: [
              { path: ROUTES.VERIFICATION, element: <VerificationQueuePage /> },
              { path: ROUTES.MODERATION_REPORTS, element: <ReportListPage /> },
              { path: ROUTES.SAFETY_REPORTS, element: <ReportListPage /> },
              { path: ROUTES.SUSPENSIONS, element: <SuspensionListPage /> },
              { path: ROUTES.ACCOUNT_SETTINGS, element: <AccountSettingsPage /> },
            ],
          },

          // Agency Specific Workflows
          {
            element: <RoleGuard allowedRoles={["AGENCY"]} />,
            children: [
              { path: ROUTES.HOST_MANAGEMENT, element: <AgencyHostListPage /> },
              { path: ROUTES.EARNINGS_COMMISSIONS, element: <EarningsOverviewPage /> },
              { path: ROUTES.DIAMONDS_SELL, element: <DiamondSalesPage /> },
              { path: ROUTES.HELP_CENTER, element: <HelpCenterPage /> },
              { path: ROUTES.TERMS_CONDITIONS, element: <TermsConditionsPage /> },
            ],
          },

          // Shared Settings
          {
            element: <RoleGuard allowedRoles={["SUPER_ADMIN", "AGENCY"]} />,
            children: [{ path: ROUTES.SETTINGS, element: <PlatformSettingsPage /> }],
          },

          { path: ROUTES.PROFILE_SETTINGS, element: <ProfileSettingsPage /> },
        ],
      },
    ],
  },

  // Error Pages
  { path: ROUTES.FORBIDDEN, element: <ForbiddenPage /> },
  { path: ROUTES.NOT_FOUND, element: <NotFoundPage /> },
  { path: "*", element: <NotFoundPage /> },
]);
