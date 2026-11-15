import React from "react";
import { Calendar, Activity } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface DashboardHeaderProps {
  timeRange: string;
  onTimeRangeChange: (range: string) => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  timeRange,
  onTimeRangeChange,
}) => {
  const { user } = useAuth();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const displayName = user?.fullName || "Super Admin";

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <span>{getGreeting()}, {displayName}</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 font-normal">
          Here's what's happening on your platform today.
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Real-time Telemetry Status Pill */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1F1142] border border-[#362168] text-xs text-slate-300 shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
            <Activity className="w-3 h-3" />
            Live Telemetry
          </span>
        </div>

        {/* Time Filter Dropdown */}
        <div className="w-[145px]">
          <Select value={timeRange} onValueChange={onTimeRangeChange}>
            <SelectTrigger className="rounded-full bg-[#1F1142] border-[#362168] text-xs font-semibold text-slate-200 hover:border-[#6DF8FB]/50">
              <div className="flex items-center gap-2 truncate">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <SelectValue placeholder="Select Range" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="this_month">This Month</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};

export default DashboardHeader;
