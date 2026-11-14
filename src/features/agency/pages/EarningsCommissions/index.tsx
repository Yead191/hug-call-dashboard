import React from "react";
import { BadgeDollarSign, TrendingUp, Calendar } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { formatMinorCurrency } from "@/lib/formatters";

export const EarningsCommissionsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Earnings & Commission Statements"
        description="Detailed breakdown of agency commission calculations, host gift allocations, and payout settlement archives."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Current Period Earnings"
          value={formatMinorCurrency(2137500)} // $21,375.00
          icon={BadgeDollarSign}
          change="+14.2%"
          trend="up"
          subtitle="Net commission payable"
        />
        <StatCard
          title="Total Lifetime Commission"
          value={formatMinorCurrency(14250000)} // $142,500.00
          icon={TrendingUp}
          subtitle="Historical cumulative payouts"
        />
        <StatCard
          title="Next Scheduled Payout"
          value="Nov 30, 2026"
          icon={Calendar}
          subtitle="Direct ACH Transfer"
        />
      </div>

      <div className="rounded-xl border border-[#362168] bg-[#1F1142] p-5 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white">Recent Payout Settlements</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#2A1A50] text-slate-300 uppercase tracking-wider">
              <tr>
                <th className="py-2.5 px-3">Period</th>
                <th className="py-2.5 px-3">Total Creator Gross</th>
                <th className="py-2.5 px-3">Agency Share (15%)</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#362168]/50 text-slate-200">
              <tr>
                <td className="py-3 px-3 font-semibold">Oct 16 - Oct 31, 2026</td>
                <td className="py-3 px-3">$58,200.00</td>
                <td className="py-3 px-3 font-bold text-[#6DF8FB]">$8,730.00</td>
                <td className="py-3 px-3 text-emerald-400 font-bold">SETTLED (ACH)</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-semibold">Oct 01 - Oct 15, 2026</td>
                <td className="py-3 px-3">$52,400.00</td>
                <td className="py-3 px-3 font-bold text-[#6DF8FB]">$7,860.00</td>
                <td className="py-3 px-3 text-emerald-400 font-bold">SETTLED (ACH)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EarningsCommissionsPage;
