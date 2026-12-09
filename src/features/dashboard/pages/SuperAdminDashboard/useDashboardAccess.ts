import { useAuth } from "@/hooks/useAuth";

/**
 * Which overview blocks to show.
 * A block appears only when the signed-in operator can open the page behind it.
 */
export function useDashboardAccess() {
  const { hasPermission } = useAuth();

  const users = hasPermission("users:view");
  const hosts = hasPermission("hosts:view");
  const packages = hasPermission("diamond_packages:view");
  const buyRequests = hasPermission("buy_requests:view");
  const agencies = hasPermission("agencies:view");
  const withdrawals = hasPermission("withdrawals:view");
  const commissions = hasPermission("commissions:view");
  const diamonds = packages || buyRequests;

  return {
    users,
    hosts,
    packages,
    buyRequests,
    agencies,
    withdrawals,
    commissions,
    diamonds,
    kpis: users || hosts || diamonds || agencies,
  };
}
