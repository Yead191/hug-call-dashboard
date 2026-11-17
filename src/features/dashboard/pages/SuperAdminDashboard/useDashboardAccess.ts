import { useAuth } from "@/hooks/useAuth";

/**
 * Which overview blocks to show.
 * A block appears only when the signed-in operator can open the page behind it.
 */
export function useDashboardAccess() {
  const { hasPermission, hasAnyPermission } = useAuth();

  const users = hasPermission("users:view");
  const hosts = hasPermission("hosts:view");
  const packages = hasPermission("diamond_packages:view");
  const buyRequests = hasPermission("buy_requests:view");
  const agencies = hasPermission("agencies:view");
  const verification = hasPermission("verification:view");
  const withdrawals = hasPermission("withdrawals:view");
  const reports = hasPermission("reports:view");
  const liveStreams = hasPermission("live_streams:view");
  const partyRooms = hasPermission("party_rooms:view");
  const auditLogs = hasPermission("audit_logs:view");
  const diamonds = packages || buyRequests;
  const revenue = diamonds || withdrawals;

  return {
    users,
    hosts,
    packages,
    buyRequests,
    agencies,
    verification,
    withdrawals,
    reports,
    liveStreams,
    partyRooms,
    auditLogs,
    diamonds,
    revenue,
    activity:
      users || hosts || withdrawals || reports || agencies,
    pending:
      verification || withdrawals || buyRequests || agencies || reports,
    platform: users || liveStreams || partyRooms,
    kpis: users || hosts || diamonds || agencies,
  };
}
