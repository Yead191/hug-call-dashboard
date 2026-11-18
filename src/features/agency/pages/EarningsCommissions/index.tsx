import React, { useMemo, useState } from "react";
import { BadgeDollarSign, Clock, Scale, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { formatDateTime } from "@/lib/date";
import { getAgencyById, getHostsByAgencyId } from "@/features/shared/mock/mockData";
import { createWithdrawal, getWithdrawals, getWithdrawalSettings } from "@/features/withdrawals/mock/mockWithdrawals";
import {
  CHANNEL_LABEL,
  WithdrawalRequest,
  formatBdt,
} from "@/features/withdrawals/types/withdrawal.types";
import { formatBdt as formatCommission } from "../HostManagement/roster";
import { WithdrawModal } from "./components/WithdrawModal";
import {
  MIN_WITHDRAW_BDT,
  availableBdt,
  diamondsBehindCommission,
  earningRows,
  heldBdt,
} from "./ledger";

type HistoryTab = "earnings" | "withdrawals";

const STATUS_STYLE: Record<WithdrawalRequest["status"], string> = {
  pending: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  paid: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  rejected: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

const STATUS_LABEL: Record<WithdrawalRequest["status"], string> = {
  pending: "Waiting on admin",
  paid: "Paid",
  rejected: "Rejected",
};

export const EarningsCommissionsPage: React.FC = () => {
  const { user } = useAuth();
  const agencyId = user?.agencyId || "";
  const agencyName = user?.agencyName || "Your agency";
  const email = user?.email || "";
  const [tick, setTick] = useState(0);
  const [tab, setTab] = useState<HistoryTab>("earnings");
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  const agency = getAgencyById(agencyId);
  const rate = agency?.commissionRate ?? 8;
  const settings = useMemo(() => getWithdrawalSettings(), [tick]);
  const hosts = useMemo(() => getHostsByAgencyId(agencyId), [agencyId, tick]);
  const withdrawals = useMemo(
    () =>
      getWithdrawals()
        .filter((item) => item.requesterId === agencyId)
        .sort((left, right) => new Date(right.requestedAt).getTime() - new Date(left.requestedAt).getTime()),
    [agencyId, tick]
  );
  const earnings = useMemo(() => earningRows(hosts, rate), [hosts, rate]);

  const earned = earnings.reduce((sum, row) => sum + row.commissionBdt, 0);
  const paid = withdrawals
    .filter((item) => item.status === "paid")
    .reduce((sum, item) => sum + item.amountBdt, 0);
  const pending = withdrawals
    .filter((item) => item.status === "pending")
    .reduce((sum, item) => sum + item.amountBdt, 0);
  const available = availableBdt(earned, withdrawals);
  const openRequest = withdrawals.find((item) => item.status === "pending");
  const canWithdraw = available >= MIN_WITHDRAW_BDT && !openRequest;

  const requestWithdraw = (draft: { amountBdt: number; channel: typeof withdrawals[number]["channel"]; accountNumber: string }) => {
    try {
      const created = createWithdrawal({
        requesterId: agencyId,
        requesterCode: agency?.code || "AGENCY",
        requesterName: agencyName,
        role: "AGENCY",
        diamonds: diamondsBehindCommission(draft.amountBdt, rate),
        amountBdt: draft.amountBdt,
        channel: draft.channel,
        accountNumber: draft.accountNumber,
      });
      setTick((value) => value + 1);
      setWithdrawOpen(false);
      setTab("withdrawals");
      toast.success(
        `${created.reference} is with admin. They pay ${formatBdt(created.amountBdt)} to ${CHANNEL_LABEL[created.channel]} ${created.accountNumber}.`
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send the request.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">Earnings & commissions</h1>
          <p className="mt-1 max-w-2xl text-xs text-slate-400 sm:text-sm">
            {agencyName} keeps {rate}% of host diamond value. 100 diamonds = ৳50, then your {rate}%. A withdrawal sends that taka to admin.
          </p>
        </div>
        <button
          type="button"
          disabled={!canWithdraw}
          onClick={() => setWithdrawOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#6DF8FB] px-5 py-2 text-xs font-bold text-[#130538] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Wallet className="h-3.5 w-3.5" />
          {openRequest ? "Request waiting" : "Withdraw"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          { label: "Commission earned", value: formatCommission(earned), note: "From your roster", icon: BadgeDollarSign, tone: "text-[#6DF8FB] bg-[#6DF8FB]/10" },
          { label: "Available", value: formatBdt(available), note: `Minimum ${formatBdt(MIN_WITHDRAW_BDT)}`, icon: Wallet, tone: "text-emerald-300 bg-emerald-500/15" },
          { label: "Waiting on admin", value: formatBdt(pending), note: openRequest ? openRequest.reference : "No open request", icon: Clock, tone: "text-amber-300 bg-amber-500/15" },
          { label: "Paid out", value: formatBdt(paid), note: "Already sent to a wallet", icon: Scale, tone: "text-indigo-300 bg-indigo-500/15" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5">
              <div className={`flex h-10 w-10 items-center justify-center rounded-full ${card.tone}`}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-4 text-xs text-slate-400">{card.label}</p>
              <p className="text-2xl font-bold tracking-tight text-white">{card.value}</p>
              <p className="mt-1 text-[11px] text-slate-500">{card.note}</p>
            </div>
          );
        })}
      </div>

      <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Payout rules from admin</p>
            <p className="mt-2 text-2xl font-bold text-white">
              {settings.diamondsAmount.toLocaleString("en-US")} diamonds = {formatBdt(settings.takaAmount)}
            </p>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-slate-400">
              This rate is how a host cashes out diamonds. Your commission is already taka, so the amount you withdraw is not converted a second time. Admin pays the wallet, or rejects it and the taka stays available.
            </p>
          </div>
          <div className="grid gap-2 text-xs sm:min-w-64">
            <p className="rounded-2xl border border-[#362168] bg-[#130538] px-4 py-3 text-slate-300">{settings.exchangeNote}</p>
            <p className="rounded-2xl border border-[#362168] bg-[#130538] px-4 py-3 text-slate-300">{settings.statusNote}</p>
          </div>
        </div>
        <p className="mt-4 text-[11px] text-slate-500">
          Held against your balance: {formatBdt(heldBdt(withdrawals))}. Rejected requests are not held.
        </p>
      </section>

      <div className="flex gap-2">
        {(
          [
            ["earnings", "Earning history"],
            ["withdrawals", "Withdrawal history"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold ${
              tab === id ? "bg-[#6DF8FB] text-[#130538]" : "border border-[#362168] bg-[#1F1142] text-slate-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "earnings" ? (
        <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#362168] bg-[#2A1A50]/70 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  <th className="px-4 py-3.5">Host</th>
                  <th className="px-4 py-3.5">Diamonds</th>
                  <th className="px-4 py-3.5">Host value</th>
                  <th className="px-4 py-3.5">Your {rate}%</th>
                  <th className="px-4 py-3.5">Credited</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#362168]/60">
                {earnings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-sm text-slate-400">
                      Commission shows up after a host earns diamonds.
                    </td>
                  </tr>
                ) : (
                  earnings.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-white">{row.hostName}</p>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-400">{row.hostCode}</p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-200">{row.diamonds.toLocaleString("en-US")}</td>
                      <td className="px-4 py-3.5 text-slate-200">{formatCommission(row.hostValueBdt)}</td>
                      <td className="px-4 py-3.5 font-bold text-[#6DF8FB]">{formatCommission(row.commissionBdt)}</td>
                      <td className="px-4 py-3.5 text-slate-300">{formatDateTime(row.creditedAt, "dd MMM yyyy")}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#362168] bg-[#2A1A50]/70 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  <th className="px-4 py-3.5">Request</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Wallet</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#362168]/60">
                {withdrawals.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-sm text-slate-400">
                      No withdrawals yet.
                    </td>
                  </tr>
                ) : (
                  withdrawals.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3.5 font-mono text-slate-200">{item.reference}</td>
                      <td className="px-4 py-3.5 font-bold text-white">{formatBdt(item.amountBdt)}</td>
                      <td className="px-4 py-3.5 text-slate-200">
                        {CHANNEL_LABEL[item.channel]}
                        <span className="mt-0.5 block font-mono text-[11px] text-slate-400">{item.accountNumber}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${STATUS_STYLE[item.status]}`}>
                          {STATUS_LABEL[item.status]}
                        </span>
                        {item.rejectReason && (
                          <p className="mt-1 max-w-xs text-[11px] text-rose-200/80">{item.rejectReason}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-slate-300">{formatDateTime(item.requestedAt, "dd MMM, HH:mm")}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {withdrawOpen && (
        <WithdrawModal
          email={email}
          available={available}
          onClose={() => setWithdrawOpen(false)}
          onConfirm={requestWithdraw}
        />
      )}
    </div>
  );
};

export default EarningsCommissionsPage;
