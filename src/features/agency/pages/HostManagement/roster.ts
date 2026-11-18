import { HostEntity } from "@/features/shared/types";

/** Gift diamonds convert to BDT before the agency rate is applied. 100 diamonds = ৳50. */
export const BDT_PER_DIAMOND = 0.5;

export function hostEarningBdt(diamonds: number): number {
  return diamonds * BDT_PER_DIAMOND;
}

export function agencyCommissionBdt(diamonds: number, ratePercent: number): number {
  return hostEarningBdt(diamonds) * (ratePercent / 100);
}

export function formatBdt(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-US")}`;
}

export type RosterFilter = "ALL" | "active" | "inactive" | "waiting" | "restricted";

export type AgencyHostAction = "pause" | "activate" | "resubmit" | "waiting" | "locked";

export function agencyHostAction(host: HostEntity): AgencyHostAction {
  if (host.accountStatus === "suspended" || host.accountStatus === "banned") return "locked";
  if (
    host.verificationStatus === "rejected" ||
    host.verificationStatus === "resubmission_required"
  ) {
    return "resubmit";
  }
  if (host.verificationStatus !== "approved") return "waiting";
  if (host.accountStatus === "active") return "pause";
  if (host.accountStatus === "inactive" || host.accountStatus === "pending") return "activate";
  return "waiting";
}

export function matchesRosterFilter(host: HostEntity, filter: RosterFilter): boolean {
  if (filter === "ALL") return true;
  if (filter === "active") return host.accountStatus === "active";
  if (filter === "inactive") return host.accountStatus === "inactive";
  if (filter === "restricted") {
    return host.accountStatus === "suspended" || host.accountStatus === "banned";
  }
  return host.verificationStatus !== "approved";
}
