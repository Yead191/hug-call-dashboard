/* eslint-disable react-refresh/only-export-components */
import { lazy } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { Permission, Role } from "@/types/permission.types";
import { ROUTES } from "./routePaths";

// Layouts
import { AuthLayout } from "@/layouts/AuthLayout";
import { DashboardLayout } from "@/layouts/DashboardLayout";

// Route Guards
import { ProtectedRoute } from "./guards/ProtectedRoute";
import { PublicOnlyRoute } from "./guards/PublicOnlyRoute";
import { RoleGuard } from "./guards/RoleGuard";
import { DashboardHomeRoute } from "./guards/DashboardHomeRoute";
import { AdminListPage, AdminDetailsPage } from "@/features/admins";

// Pages
const LoginPage = lazy(() => import("@/features/auth/pages/Login"));
const AgencyRegisterPage = lazy(() => import("@/features/auth/pages/AgencyRegister"));
const AgencyRegistrationVerifyPage = lazy(
  () => import("@/features/auth/pages/AgencyRegistrationVerify")
);
const AgencyRegistrationSuccessPage = lazy(
  () => import("@/features/auth/pages/AgencyRegistrationSuccess")
);
const ForgotPasswordPage = lazy(() => import("@/features/auth/pages/ForgotPassword"));
const VerifyOtpPage = lazy(() => import("@/features/auth/pages/VerifyOtp"));
const ResetPasswordPage = lazy(() => import("@/features/auth/pages/ResetPassword"));
const PublicCarRacingPage = lazy(() => import("@/features/games/pages/PublicCarRacing"));

const UserListPage = lazy(() => import("@/features/users"));
const UserDetailsPage = lazy(() =>
  import("@/features/users").then((m) => ({ default: m.UserDetailsPage }))
);
const HostListPage = lazy(() => import("@/features/hosts"));
const HostDetailsPage = lazy(() =>
  import("@/features/hosts").then((m) => ({ default: m.HostDetailsPage }))
);
const AgencyListPage = lazy(() => import("@/features/agencies"));
const AgencyApplicationsPage = lazy(() =>
  import("@/features/agencies").then((module) => ({ default: module.AgencyApplicationsPage }))
);
const AgencyDetailsPage = lazy(() =>
  import("@/features/agencies").then((m) => ({ default: m.AgencyDetailsPage }))
);
const AgencyOperationsPage = lazy(() => import("@/features/agencies/pages/AgencyOperations"));
const WithdrawalListPage = lazy(() => import("@/features/withdrawals/pages/WithdrawalList"));
const ReportListPage = lazy(() => import("@/features/reports/pages/ReportList"));
const BuyRequestListPage = lazy(() => import("@/features/buy-requests/pages/BuyRequestList"));
const PaymentMethodsPage = lazy(() => import("@/features/buy-requests/pages/PaymentMethods"));
const LiveStreamListPage = lazy(() => import("@/features/live-streams/pages/LiveStreamList"));
const LiveStreamDetailsPage = lazy(() => import("@/features/live-streams/pages/LiveStreamDetails"));
const DiamondPackageListPage = lazy(
  () => import("@/features/diamond-packages/pages/DiamondPackageList")
);
const PushCampaignListPage = lazy(
  () => import("@/features/push-notifications/pages/PushCampaignList")
);
const PushCampaignDetailsPage = lazy(
  () => import("@/features/push-notifications/pages/PushCampaignDetails")
);
const GiftManagementPage = lazy(
  () => import("@/features/gifts/pages/GiftManagement")
);
const GiftCategoryDetailsPage = lazy(
  () => import("@/features/gifts/pages/GiftCategoryDetails")
);
const HostVerificationPage = lazy(() =>
  import("@/features/verification").then((m) => ({ default: m.HostVerificationPage }))
);
const AdminNotificationListPage = lazy(
  () => import("@/features/admin-notifications/pages/AdminNotificationList")
);
const SupportTicketListPage = lazy(() => import("@/features/support/pages/SupportTicketList"));
const SupportTicketDetailsPage = lazy(() => import("@/features/support/pages/SupportTicketDetails"));

const PartyRoomListPage = lazy(() => import("@/features/party-rooms/pages/PartyRoomList"));
const PartyRoomDetailsPage = lazy(() => import("@/features/party-rooms/pages/PartyRoomDetails"));
const GameListPage = lazy(() => import("@/features/games/pages/GameList"));
const GameSettingsPage = lazy(() => import("@/features/games/pages/GameSettings"));
const CarRacingLivePage = lazy(() => import("@/features/games/pages/CarRacingLive"));
const CarRacingVehiclesPage = lazy(() => import("@/features/games/pages/CarRacingVehicles"));
const CarRacingSchedulesPage = lazy(() => import("@/features/games/pages/CarRacingSchedules"));
const GameReportsPage = lazy(() => import("@/features/games/pages/GameReports"));
const GameRoundsPage = lazy(() => import("@/features/games/pages/GameRounds"));
const GameRoundDetailsPage = lazy(() => import("@/features/games/pages/GameRoundDetails"));
const GamePlayerHistoryPage = lazy(() => import("@/features/games/pages/GamePlayerHistory"));
const GameBlockedPlayersPage = lazy(() => import("@/features/games/pages/GameBlockedPlayers"));
const AdminTasksPage = lazy(() => import("@/features/tasks/pages/AdminTasks"));
const BanListPage = lazy(() => import("@/features/bans/pages/BanList"));
const SuspensionListPage = lazy(() => import("@/features/suspensions/pages/SuspensionList"));
const AgencyHostListPage = lazy(() => import("@/features/agency/pages/HostManagement"));
const AgencyHostDetailsPage = lazy(() => import("@/features/agency/pages/HostDetails"));
const EarningsOverviewPage = lazy(() => import("@/features/agency/pages/EarningsCommissions"));
const DiamondSalesPage = lazy(() => import("@/features/agency/pages/DiamondsSell"));
const AgencyJoinRequestsPage = lazy(() => import("@/features/agency/pages/JoinRequests"));
const AgencySettingsPage = lazy(() => import("@/features/agency/pages/AgencySettings"));
const AuditLogListPage = lazy(() => import("@/features/audit-logs/pages/AuditLogList"));
const PlatformSettingsPage = lazy(() => import("@/features/settings/pages/PlatformSettings"));
const AccountSettingsPage = lazy(() => import("@/features/settings/pages/AccountSettings"));
const ProfileSettingsPage = lazy(() => import("@/features/settings/pages/ProfileSettings"));

const ForbiddenPage = lazy(() => import("@/features/errors/pages/Forbidden"));
const NotFoundPage = lazy(() => import("@/features/errors/pages/NotFound"));

const guard = (allowedRoles: Role | Role[], permission?: Permission) => (
  <RoleGuard allowedRoles={allowedRoles} permission={permission} />
);

export const router = createBrowserRouter([
  // Public WebView game route. This is intentionally outside auth and dashboard layouts.
  { path: "/games/:gameSlug", element: <PublicCarRacingPage /> },

  // Public Authentication Routes
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: ROUTES.LOGIN, element: <LoginPage /> },
          { path: ROUTES.APPLY, element: <AgencyRegisterPage /> },
          { path: ROUTES.VERIFY_EMAIL, element: <AgencyRegistrationVerifyPage /> },
          { path: ROUTES.AGENCY_PENDING, element: <AgencyRegistrationSuccessPage /> },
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
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN", "AGENCY"]),
            children: [{ path: ROUTES.DASHBOARD, element: <DashboardHomeRoute /> }],
          },

          {
            element: guard("SUPER_ADMIN", "admins:view"),
            children: [
              { path: ROUTES.ADMINS, element: <AdminListPage /> },
              { path: ROUTES.ADMIN_DETAILS(), element: <AdminDetailsPage /> },
            ],
          },
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"], "agencies:view"),
            children: [
              { path: ROUTES.AGENCIES, element: <AgencyListPage /> },
              { path: "/agencies/:id", element: <AgencyDetailsPage /> },
            ],
          },
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"], "agencies:view"),
            children: [
              { path: ROUTES.AGENCY_ADMIN, element: <AgencyListPage /> },
              { path: ROUTES.AGENCY_APPLICATIONS, element: <AgencyApplicationsPage /> },
              { path: ROUTES.AGENCY_SELLER_REQUESTS, element: <AgencyOperationsPage /> },
              { path: ROUTES.AGENCY_SELLER_PACKAGES, element: <AgencyOperationsPage /> },
              { path: ROUTES.AGENCY_SELLER_ORDERS, element: <AgencyOperationsPage /> },
              { path: ROUTES.AGENCY_SELLER_TRANSFERS, element: <AgencyOperationsPage /> },
              { path: ROUTES.AGENCY_COMMISSION_SETTINGS, element: <AgencyOperationsPage /> },
            ],
          },
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"], "users:view"),
            children: [
              { path: ROUTES.USERS, element: <UserListPage /> },
              { path: "/users/:id", element: <UserDetailsPage /> },
            ],
          },
          {
            element: guard(["SUPER_ADMIN", "ADMIN", "SUB_ADMIN"], "hosts:view"),
            children: [
              { path: ROUTES.HOSTS, element: <HostListPage /> },
              { path: "/hosts/:id", element: <HostDetailsPage /> },
            ],
          },
          {
            element: guard(["SUPER_ADMIN", "ADMIN", "SUB_ADMIN"], "live_streams:view"),
            children: [
              { path: ROUTES.LIVE_STREAMS, element: <LiveStreamListPage /> },
              { path: "/live-streams/:id", element: <LiveStreamDetailsPage /> },
            ],
          },
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"], "party_rooms:view"),
            children: [
              { path: ROUTES.PARTY_ROOMS, element: <PartyRoomListPage /> },
              { path: "/party-rooms/:id", element: <PartyRoomDetailsPage /> },
            ],
          },
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"], "games:view"),
            children: [
              { path: ROUTES.GAMES, element: <GameListPage /> },
              { path: "/games/blocks", element: <GameBlockedPlayersPage /> },
              { path: "/games/:gameType/settings", element: <GameSettingsPage /> },
              { path: "/games/CAR_RACING/live", element: <CarRacingLivePage /> },
              { path: "/games/CAR_RACING/vehicles", element: <CarRacingVehiclesPage /> },
              { path: "/games/CAR_RACING/schedules", element: <CarRacingSchedulesPage /> },
              { path: "/games/:gameType/reports", element: <GameReportsPage /> },
              { path: "/games/:gameType/rounds", element: <GameRoundsPage /> },
              { path: "/games/:gameType/rounds/:roundId", element: <GameRoundDetailsPage /> },
              { path: "/games/:gameType/players/:userId", element: <GamePlayerHistoryPage /> },
            ],
          },
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"], "diamond_packages:view"),
            children: [{ path: ROUTES.DIAMOND_PACKAGES, element: <DiamondPackageListPage /> }],
          },
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"], "tasks:view"),
            children: [{ path: ROUTES.TASKS, element: <AdminTasksPage /> }],
          },
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"], "payment_methods:view"),
            children: [{ path: ROUTES.PAYMENT_METHODS, element: <PaymentMethodsPage /> }],
          },
          {
            element: guard(["SUPER_ADMIN"], "notifications:view"),
            children: [
              { path: ROUTES.PUSH_NOTIFICATIONS, element: <PushCampaignListPage /> },
              { path: ROUTES.PUSH_CAMPAIGN_DETAILS(), element: <PushCampaignDetailsPage /> },
            ],
          },
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"], "gifts:view"),
            children: [
              { path: ROUTES.GIFTS, element: <GiftManagementPage /> },
              {
                path: ROUTES.GIFT_CATEGORY_DETAILS(),
                element: <GiftCategoryDetailsPage />,
              },
            ],
          },
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"], "buy_requests:view"),
            children: [{ path: ROUTES.BUY_REQUESTS, element: <BuyRequestListPage /> }],
          },
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"], "withdrawals:view"),
            children: [{ path: ROUTES.WITHDRAWALS, element: <WithdrawalListPage /> }],
          },
          {
            element: guard(["SUPER_ADMIN", "ADMIN", "SUB_ADMIN"], "reports:view"),
            children: [
              { path: ROUTES.REPORTS, element: <ReportListPage /> },
              { path: ROUTES.MODERATION_REPORTS, element: <ReportListPage /> },
              { path: ROUTES.SAFETY_REPORTS, element: <ReportListPage /> },
            ],
          },
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"], "support:view"),
            children: [
              { path: ROUTES.SUPPORT_TICKETS, element: <SupportTicketListPage /> },
              { path: ROUTES.TICKET_DETAILS(), element: <SupportTicketDetailsPage /> },
            ],
          },
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"], "bans:view"),
            children: [{ path: ROUTES.BANS, element: <BanListPage /> }],
          },
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"], "verification:view"),
            children: [{ path: ROUTES.HOST_VERIFICATION, element: <HostVerificationPage /> }],
          },
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"]),
            children: [{ path: ROUTES.NOTIFICATIONS, element: <AdminNotificationListPage /> }],
          },
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"], "suspensions:view"),
            children: [{ path: ROUTES.SUSPENSIONS, element: <SuspensionListPage /> }],
          },
          {
            element: guard(["SUPER_ADMIN", "ADMIN", "SUB_ADMIN"], "audit_logs:view"),
            children: [{ path: ROUTES.AUDIT_LOGS, element: <AuditLogListPage /> }],
          },
          {
            element: guard(["ADMIN", "SUB_ADMIN"]),
            children: [{ path: ROUTES.ACCOUNT_SETTINGS, element: <AccountSettingsPage /> }],
          },

          // Agency Specific Workflows
          {
            path: "/host-management",
            element: <RoleGuard allowedRoles={["AGENCY"]} />,
            children: [
              { index: true, element: <AgencyHostListPage /> },
              { path: ":hostId", element: <AgencyHostDetailsPage /> },
            ],
          },
          {
            element: <RoleGuard allowedRoles={["AGENCY"]} />,
            children: [
              { path: ROUTES.AGENCY_REQUESTS, element: <AgencyJoinRequestsPage /> },
              { path: ROUTES.EARNINGS_COMMISSIONS, element: <EarningsOverviewPage /> },
              { path: ROUTES.DIAMONDS_SELL, element: <DiamondSalesPage /> },
              { path: ROUTES.AGENCY_SETTINGS, element: <AgencySettingsPage /> },
            ],
          },

          // Shared Settings
          {
            element: guard(["SUPER_ADMIN", "SUB_ADMIN"], "settings:view"),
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
