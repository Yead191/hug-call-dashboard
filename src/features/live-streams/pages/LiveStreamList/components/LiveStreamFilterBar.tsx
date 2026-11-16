import React, { useState, useEffect } from "react";
import { Search, Download, X, Eye, Check, Radio } from "lucide-react";
import {
  LiveStreamFilterState,
  LiveListTab,
  LiveStreamColumnVisibility,
  LiveStreamStatus,
} from "../../../types/liveStream.types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface LiveStreamFilterBarProps {
  filter: LiveStreamFilterState;
  onFilterChange: (patch: Partial<LiveStreamFilterState>) => void;
  tabCounts: Record<LiveListTab, number>;
  columnVisibility: LiveStreamColumnVisibility;
  onToggleColumn: (col: keyof LiveStreamColumnVisibility) => void;
  onExportCsv: () => void;
  onClearFilters: () => void;
  activeFilterCount: number;
}

export const LiveStreamFilterBar: React.FC<LiveStreamFilterBarProps> = ({
  filter,
  onFilterChange,
  tabCounts,
  columnVisibility,
  onToggleColumn,
  onExportCsv,
  onClearFilters,
  activeFilterCount,
}) => {
  const [localSearch, setLocalSearch] = useState(filter.search);
  const [showColumnsMenu, setShowColumnsMenu] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (localSearch !== filter.search) {
        onFilterChange({ search: localSearch, page: 1 });
      }
    }, 300);
    return () => clearTimeout(handler);
  }, [localSearch, filter.search, onFilterChange]);

  const tabs: { id: LiveListTab; label: string; isLivePulse?: boolean }[] = [
    { id: "ALL", label: "All Broadcasts" },
    { id: "LIVE", label: "Live Now", isLivePulse: true },
    { id: "REPORTED", label: "Reported Streams" },
    { id: "ENDED", label: "Ended" },
    { id: "TERMINATED", label: "Terminated" },
  ];

  const categories = [
    "Entertainment",
    "Gaming",
    "Talk Show",
    "Music",
    "Social",
    "Dancing",
    "PK Battle",
  ];

  return (
    <div className="space-y-4">
      {/* Tabs Row */}
      <div className="flex items-center gap-2 border-b border-[#362168] overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const isActive = filter.tab === tab.id;
          const count = tabCounts[tab.id];
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterChange({ tab: tab.id, page: 1 })}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 -mb-[2px] cursor-pointer shrink-0 ${
                isActive
                  ? "border-[#6DF8FB] text-[#6DF8FB]"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-1.5">
                {tab.isLivePulse && (
                  <Radio
                    className={`w-3 h-3 ${
                      isActive ? "text-[#6DF8FB] animate-pulse" : "text-rose-400"
                    }`}
                  />
                )}
                <span>{tab.label}</span>
              </div>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  isActive
                    ? "bg-[#6DF8FB] text-[#130538]"
                    : "bg-[#1F1142] text-slate-400 border border-[#362168]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Controls & Filter Selects */}
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 shadow-md">
        {/* Search */}
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search stream, host, ID, agency..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2 text-xs bg-[#130538] border border-[#362168] focus:border-[#6DF8FB] rounded-xl text-white placeholder-slate-500 focus:outline-none transition-colors"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap items-center gap-2 flex-1 justify-start lg:justify-end">
          {/* Category Select */}
          <div className="w-36">
            <Select
              value={filter.category}
              onValueChange={(val) => onFilterChange({ category: val, page: 1 })}
            >
              <SelectTrigger className="w-full h-8 text-xs bg-[#130538] border-[#362168] text-slate-200">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent className="bg-[#1F1142] border-[#362168] text-slate-200">
                <SelectItem value="ALL">All Categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Affiliation Select */}
          <div className="w-36">
            <Select
              value={filter.affiliation}
              onValueChange={(val) =>
                onFilterChange({
                  affiliation: val as LiveStreamFilterState["affiliation"],
                  page: 1,
                })
              }
            >
              <SelectTrigger className="w-full h-8 text-xs bg-[#130538] border-[#362168] text-slate-200">
                <SelectValue placeholder="All Affiliations" />
              </SelectTrigger>
              <SelectContent className="bg-[#1F1142] border-[#362168] text-slate-200">
                <SelectItem value="ALL">All Affiliations</SelectItem>
                <SelectItem value="INDIVIDUAL">Individual Only</SelectItem>
                <SelectItem value="AGENCY">Under Agency</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Status Select */}
          <div className="w-32">
            <Select
              value={filter.status}
              onValueChange={(val) =>
                onFilterChange({
                  status: val as LiveStreamStatus | "ALL",
                  page: 1,
                })
              }
            >
              <SelectTrigger className="w-full h-8 text-xs bg-[#130538] border-[#362168] text-slate-200">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent className="bg-[#1F1142] border-[#362168] text-slate-200">
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="LIVE">Live Now</SelectItem>
                <SelectItem value="ENDED">Ended</SelectItem>
                <SelectItem value="TERMINATED">Terminated</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Column Visibility Popover Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowColumnsMenu(!showColumnsMenu)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white bg-[#130538] border border-[#362168] rounded-xl transition-all cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#6DF8FB]" />
              Columns
            </button>

            {showColumnsMenu && (
              <div
                className="absolute right-0 top-10 w-44 rounded-xl bg-[#1F1142] border border-[#362168] shadow-2xl p-2 z-50 space-y-1"
                onMouseLeave={() => setShowColumnsMenu(false)}
              >
                {(Object.keys(columnVisibility) as (keyof LiveStreamColumnVisibility)[]).map(
                  (col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => onToggleColumn(col)}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs text-left rounded-lg hover:bg-[#2A1A50] text-slate-300 capitalize cursor-pointer"
                    >
                      <span>{col}</span>
                      {columnVisibility[col] && <Check className="w-3.5 h-3.5 text-[#6DF8FB]" />}
                    </button>
                  )
                )}
              </div>
            )}
          </div>

          {/* CSV Export Button */}
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white bg-[#130538] border border-[#362168] rounded-xl transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#A78BFA]" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-slate-400 font-medium">Active filters:</span>
          {filter.search && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] bg-[#2A1A50] border border-[#362168] text-white">
              Search: {filter.search}
              <X
                className="w-3 h-3 cursor-pointer text-slate-400 hover:text-white"
                onClick={() => {
                  setLocalSearch("");
                  onFilterChange({ search: "", page: 1 });
                }}
              />
            </span>
          )}
          {filter.category !== "ALL" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] bg-[#2A1A50] border border-[#362168] text-white">
              Category: {filter.category}
              <X
                className="w-3 h-3 cursor-pointer text-slate-400 hover:text-white"
                onClick={() => onFilterChange({ category: "ALL", page: 1 })}
              />
            </span>
          )}
          {filter.affiliation !== "ALL" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] bg-[#2A1A50] border border-[#362168] text-white">
              Affiliation: {filter.affiliation === "INDIVIDUAL" ? "Individual" : "Under Agency"}
              <X
                className="w-3 h-3 cursor-pointer text-slate-400 hover:text-white"
                onClick={() => onFilterChange({ affiliation: "ALL", page: 1 })}
              />
            </span>
          )}
          {filter.status !== "ALL" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] bg-[#2A1A50] border border-[#362168] text-white">
              Status: {filter.status}
              <X
                className="w-3 h-3 cursor-pointer text-slate-400 hover:text-white"
                onClick={() => onFilterChange({ status: "ALL", page: 1 })}
              />
            </span>
          )}
          <button
            type="button"
            onClick={onClearFilters}
            className="text-[11px] text-[#6DF8FB] hover:underline font-bold cursor-pointer ml-1"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
};
