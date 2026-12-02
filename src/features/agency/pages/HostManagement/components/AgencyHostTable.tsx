import React from "react";
import { Link } from "react-router-dom";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { HostAccountStatus, HostEntity } from "@/features/shared/types";
import { ROUTES } from "@/routes/routePaths";
import { agencyCommissionBdt, agencyHostAction, formatBdt } from "../roster";

const STATUS_LABEL: Record<HostAccountStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  pending: "Pending",
  suspended: "Suspended",
  banned: "Banned",
};

interface AgencyHostTableProps {
  hosts: HostEntity[];
  commissionRate: number;
  onPause: (host: HostEntity) => void;
  onActivate: (host: HostEntity) => void;
}

export const AgencyHostTable: React.FC<AgencyHostTableProps> = ({
  hosts,
  commissionRate,
  onPause,
  onActivate,
}) => {
  if (hosts.length === 0) {
    return (
      <div className="rounded-2xl border border-[#362168] bg-[#1F1142] px-6 py-16 text-center">
        <p className="text-sm font-bold text-white">No hosts in this view</p>
        <p className="mt-1 text-xs text-slate-400">Register a host, or clear the filter.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-lg">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#362168] bg-[#130538]/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3.5">Host</th>
              <th className="px-4 py-3.5">Diamonds</th>
              <th className="px-4 py-3.5">Your commission</th>
              <th className="px-4 py-3.5">Calls</th>
              <th className="px-4 py-3.5">Identity</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/50">
            {hosts.map((host) => {
              const action = agencyHostAction(host);
              const commission = agencyCommissionBdt(host.totalEarningDiamonds, commissionRate);
              return (
                <tr key={host.id} className="transition-colors hover:bg-[#2A1A50]/40">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={host.profile}
                        alt=""
                        className="h-10 w-10 rounded-xl object-cover border border-[#362168]"
                      />
                      <div>
                        <p className="font-bold text-white">{host.fullName}</p>
                        <p className="text-[11px] text-slate-400">
                          @{host.username} · {host.hostCode} · LV {host.level}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <DiamondAmount amount={host.totalEarningDiamonds} size="sm" showExact />
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-[#6DF8FB]">{formatBdt(commission)}</p>
                    <p className="text-[11px] text-slate-500">{commissionRate}% of earnings</p>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-white">
                    {host.receivedCallsCount.toLocaleString("en-US")}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={host.verificationStatus} />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <HostStatusSelect
                        host={host}
                        canChange={action === "pause" || action === "activate"}
                        onPause={onPause}
                        onActivate={onActivate}
                      />
                      {host.isLive && <StatusBadge status="LIVE" />}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Link
                      to={ROUTES.HOST_MANAGEMENT_DETAILS(host.id)}
                      className="inline-flex rounded-full bg-[#6DF8FB] px-3 py-1.5 text-[11px] font-bold text-[#130538]"
                    >
                      View details
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const HostStatusSelect: React.FC<{
  host: HostEntity;
  canChange: boolean;
  onPause: (host: HostEntity) => void;
  onActivate: (host: HostEntity) => void;
}> = ({ host, canChange, onPause, onActivate }) => (
  <Select
    value={host.accountStatus}
    disabled={!canChange}
    onValueChange={(value) => {
      if (value === "inactive") onPause(host);
      if (value === "active") onActivate(host);
    }}
  >
    <SelectTrigger className="h-8 w-[132px] rounded-full text-[11px] font-bold">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      {canChange ? (
        <>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="inactive">Inactive</SelectItem>
        </>
      ) : (
        <SelectItem value={host.accountStatus}>{STATUS_LABEL[host.accountStatus]}</SelectItem>
      )}
    </SelectContent>
  </Select>
);
