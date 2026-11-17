import React, { useEffect, useState } from "react";
import { Search, RotateCcw } from "lucide-react";
import {
  BuyRequestFilterState,
  BuyRequestTab,
  CHANNELS,
  CHANNEL_LABEL,
  PaymentChannel,
} from "../types/buyRequest.types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BuyRequestFilterBarProps {
  filters: BuyRequestFilterState;
  onChange: (patch: Partial<BuyRequestFilterState>) => void;
  onReset: () => void;
  tabCounts: Record<BuyRequestTab, number>;
  totalResults: number;
}

const TABS: Array<{ id: BuyRequestTab; label: string }> = [
  { id: "PENDING", label: "Waiting" },
  { id: "APPROVED", label: "Credited" },
  { id: "REJECTED", label: "Rejected" },
  { id: "ALL", label: "All" },
];

export const BuyRequestFilterBar: React.FC<BuyRequestFilterBarProps> = ({
  filters,
  onChange,
  onReset,
  tabCounts,
  totalResults,
}) => {
  const [searchInput, setSearchInput] = useState(filters.search);

  useEffect(() => {
    setSearchInput(filters.search);
  }, [filters.search]);

  useEffect(() => {
    if (searchInput === filters.search) return;
    const timer = setTimeout(() => {
      onChange({ search: searchInput, page: 1 });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, filters.search, onChange]);

  const hasActiveFilters =
    filters.search !== "" || filters.tab !== "PENDING" || filters.channel !== "ALL";

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 sm:p-5 shadow-lg space-y-4">
      <div className="flex flex-wrap items-center gap-2 border-b border-[#362168]/60 pb-3">
        {TABS.map((tab) => {
          const isActive = filters.tab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange({ tab: tab.id, page: 1 })}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? "bg-[#6DF8FB] text-[#130538] shadow-[0_0_12px_rgba(109,248,251,0.3)]"
                  : "bg-[#130538] text-slate-300 hover:text-white border border-[#362168]"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 rounded-full text-[10px] font-bold ${
                  isActive ? "bg-[#130538] text-[#6DF8FB]" : "bg-[#2A1A50] text-slate-400"
                }`}
              >
                {tabCounts[tab.id]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search user, user ID, sender number, or transaction ID..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-[#6DF8FB] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="w-[140px]">
            <Select
              value={filters.channel}
              onValueChange={(value) =>
                onChange({ channel: value as PaymentChannel | "ALL", page: 1 })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Channel" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All channels</SelectItem>
                {CHANNELS.map((channel) => (
                  <SelectItem key={channel} value={channel}>
                    {CHANNEL_LABEL[channel]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-300 hover:text-white bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] rounded-xl transition-all cursor-pointer"
              title="Reset filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="text-xs text-slate-400 px-1">
        Showing <span className="font-bold text-[#6DF8FB]">{totalResults}</span> request
        {totalResults === 1 ? "" : "s"}
      </div>
    </div>
  );
};
