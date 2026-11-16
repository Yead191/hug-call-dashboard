import React, { useState, useEffect } from "react";
import { Search, RotateCcw, Download, SlidersHorizontal, Check } from "lucide-react";
import {
  AgencyFilterState,
  AgencyListTab,
  AgencyTableColumnVisibility,
} from "../types/agency.types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AgencyFilterBarProps {
  filters: AgencyFilterState;
  onChange: (filters: AgencyFilterState) => void;
  onReset: () => void;
  onExportCsv: () => void;
  tabCounts: { all: number; pending_verification: number; active: number; suspended_banned: number };
  columnVisibility: AgencyTableColumnVisibility;
  onColumnVisibilityChange: (cols: AgencyTableColumnVisibility) => void;
  totalResults: number;
}

export const AgencyFilterBar: React.FC<AgencyFilterBarProps> = ({
  filters,
  onChange,
  onReset,
  onExportCsv,
  tabCounts,
  columnVisibility,
  onColumnVisibilityChange,
  totalResults,
}) => {
  const [searchInput, setSearchInput] = useState(filters.search);
  const [showColMenu, setShowColMenu] = useState(false);

  // Debounce search input by 300ms
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        onChange({ ...filters, search: searchInput, page: 1 });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, filters, onChange]);

  const tabs: Array<{ id: AgencyListTab; label: string; count: number }> = [
    { id: "all", label: "All Agencies", count: tabCounts.all },
    { id: "pending_verification", label: "Pending Verification", count: tabCounts.pending_verification },
    { id: "active", label: "Active", count: tabCounts.active },
    { id: "suspended_banned", label: "Suspended / Banned", count: tabCounts.suspended_banned },
  ];

  const hasActiveFilters =
    filters.search !== "" ||
    filters.accountStatus !== "ALL" ||
    filters.verificationStatus !== "ALL" ||
    filters.registeredVia !== "ALL";

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 sm:p-5 shadow-lg space-y-4">
      {/* Tabs Row */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#362168]/60 pb-3">
        {tabs.map((tab) => {
          const isActive = filters.tab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange({ ...filters, tab: tab.id, page: 1 })}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? "bg-[#6DF8FB] text-[#130538] shadow-[0_0_12px_rgba(109,248,251,0.3)]"
                  : "bg-[#130538] text-slate-300 hover:text-white border border-[#362168]"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  isActive ? "bg-[#130538] text-[#6DF8FB]" : "bg-[#2A1A50] text-slate-400"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Toolbar Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by agency name, code (STR-001), owner, or phone..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-[#6DF8FB] transition-colors"
          />
        </div>

        {/* Dropdowns & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Account Status Filter */}
          <div className="w-[125px]">
            <Select
              value={filters.accountStatus}
              onValueChange={(val) =>
                onChange({ ...filters, accountStatus: val as AgencyFilterState["accountStatus"], page: 1 })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="banned">Banned</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Verification Status Filter */}
          <div className="w-[145px]">
            <Select
              value={filters.verificationStatus}
              onValueChange={(val) =>
                onChange({ ...filters, verificationStatus: val as AgencyFilterState["verificationStatus"], page: 1 })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Verification" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Verification</SelectItem>
                <SelectItem value="approved">Verified</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="resubmission_required">Resubmit Req.</SelectItem>
                <SelectItem value="not_submitted">Not Submitted</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sort By */}
          <div className="w-[135px]">
            <Select
              value={filters.sortBy}
              onValueChange={(val) =>
                onChange({ ...filters, sortBy: val as AgencyFilterState["sortBy"] })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="earnings">Top Earnings</SelectItem>
                <SelectItem value="hosts">Most Hosts</SelectItem>
                <SelectItem value="commission">Commission %</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Column Visibility Popover Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowColMenu(!showColMenu)}
              className="p-2 text-slate-300 hover:text-white bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] rounded-xl transition-colors cursor-pointer"
              title="Columns visibility"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            {showColMenu && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setShowColMenu(false)} />
                <div className="absolute right-0 top-12 z-30 w-48 rounded-2xl bg-[#130538] border border-[#362168] shadow-2xl p-2.5 space-y-1 text-xs">
                  <div className="font-bold text-slate-300 px-2 py-1">Toggle Columns</div>
                  {Object.keys(columnVisibility).map((key) => {
                    const colKey = key as keyof AgencyTableColumnVisibility;
                    const isChecked = columnVisibility[colKey];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() =>
                          onColumnVisibilityChange({
                            ...columnVisibility,
                            [colKey]: !isChecked,
                          })
                        }
                        className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-slate-300 hover:bg-[#2A1A50] hover:text-white transition-colors cursor-pointer"
                      >
                        <span className="capitalize">{key}</span>
                        {isChecked && <Check className="w-3.5 h-3.5 text-[#6DF8FB]" />}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Export CSV Button */}
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-300 hover:text-white bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] rounded-xl transition-all cursor-pointer"
            title="Export CSV"
          >
            <Download className="w-3.5 h-3.5 text-[#6DF8FB]" />
            <span className="hidden sm:inline">Export</span>
          </button>

          {/* Reset Filters */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-300 hover:text-white bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] rounded-xl transition-all cursor-pointer"
              title="Reset all filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          Showing <span className="font-bold text-[#6DF8FB]">{totalResults}</span> organization{totalResults === 1 ? "" : "s"}
        </span>
      </div>
    </div>
  );
};
