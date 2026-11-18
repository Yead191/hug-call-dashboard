import React from "react";
import { AgencyOverview, formatBdt } from "../overview";

export const CommissionTier: React.FC<{ data: AgencyOverview }> = ({ data }) => {
  const progress = Math.min(100, Math.round((data.tierProgressBdt / data.tierTargetBdt) * 100));

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 sm:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
        <div className="min-w-[180px]">
          <p className="text-sm font-bold text-white">
            Commission rate: <span className="text-[#6DF8FB]">{data.commissionRate}%</span>
          </p>
          <p className="text-xs text-slate-400 mt-1">Last month paid {formatBdt(data.lastMonthRewardBdt)}</p>
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between gap-3 text-xs text-slate-300">
            <span>This month, {formatBdt(data.tierTargetBdt)} in host earnings moves the rate to {data.nextRate}%</span>
            <span className="font-semibold text-white shrink-0">
              {formatBdt(data.tierProgressBdt)} / {formatBdt(data.tierTargetBdt)}
            </span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-[#130538] overflow-hidden">
            <div className="h-full rounded-full bg-[#6DF8FB]" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
};
