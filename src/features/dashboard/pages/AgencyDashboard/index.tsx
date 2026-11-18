import React, { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AgencyKpis } from "./components/AgencyKpis";
import { CommissionTier } from "./components/CommissionTier";
import { EarningsAndInvite } from "./components/EarningsAndInvite";
import { RosterAndActivity } from "./components/RosterAndActivity";
import { AgencyRange, getAgencyOverview } from "./overview";

const RANGES: { value: AgencyRange; label: string }[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "month", label: "This month" },
];

export const AgencyDashboard: React.FC = () => {
  const { user } = useAuth();
  const [range, setRange] = useState<AgencyRange>("month");
  const data = getAgencyOverview(range);
  const agencyName = user?.agencyName || "Dream Agency";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Welcome back, {agencyName}</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">Your hosts, diamond sales, and commission.</p>
        </div>
        <div className="w-[160px]">
          <Select value={range} onValueChange={(value) => setRange(value as AgencyRange)}>
            <SelectTrigger className="rounded-full bg-[#1F1142] border-[#362168] text-xs font-semibold text-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RANGES.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <AgencyKpis data={data} />
      <CommissionTier data={data} />
      <EarningsAndInvite data={data} />
      <RosterAndActivity data={data} />
    </div>
  );
};

export default AgencyDashboard;
