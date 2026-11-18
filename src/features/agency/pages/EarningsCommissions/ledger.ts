import { HostEntity } from "@/features/shared/types";
import { WithdrawalRequest } from "@/features/withdrawals/types/withdrawal.types";
import { BDT_PER_DIAMOND, agencyCommissionBdt, hostEarningBdt } from "../HostManagement/roster";

/** Agency cash-out floor. Commission is already in taka, so the floor is taka. */
export const MIN_WITHDRAW_BDT = 1000;

export interface EarningRow {
  id: string;
  hostName: string;
  hostCode: string;
  diamonds: number;
  hostValueBdt: number;
  commissionBdt: number;
  creditedAt: string;
}

export function earningRows(hosts: HostEntity[], ratePercent: number): EarningRow[] {
  return hosts
    .filter((host) => host.totalEarningDiamonds > 0)
    .map((host) => ({
      id: host.id,
      hostName: host.fullName,
      hostCode: host.hostCode,
      diamonds: host.totalEarningDiamonds,
      hostValueBdt: hostEarningBdt(host.totalEarningDiamonds),
      commissionBdt: agencyCommissionBdt(host.totalEarningDiamonds, ratePercent),
      creditedAt: host.joinedAt,
    }))
    .sort((left, right) => new Date(right.creditedAt).getTime() - new Date(left.creditedAt).getTime());
}

/** Host diamonds that produced this commission, so admin's ledger stays tied to the roster. */
export function diamondsBehindCommission(amountBdt: number, ratePercent: number): number {
  const perDiamond = BDT_PER_DIAMOND * (ratePercent / 100);
  if (perDiamond <= 0) return 0;
  return Math.round(amountBdt / perDiamond);
}

export function heldBdt(withdrawals: WithdrawalRequest[]): number {
  return withdrawals
    .filter((item) => item.status === "pending" || item.status === "paid")
    .reduce((sum, item) => sum + item.amountBdt, 0);
}

export function availableBdt(earned: number, withdrawals: WithdrawalRequest[]): number {
  return Math.max(0, Math.round(earned - heldBdt(withdrawals)));
}
