import React, { useState, useEffect } from "react";
import {
  Search,
  Download,
  X,
  Eye,
  Check,
} from "lucide-react";
import {
  HostFilterState,
  HostListTab,
  HostColumnVisibility,
} from "../types/host.types";
import { HostAccountStatus, VerificationStatus, AgencyEntity } from "@/features/shared/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface HostFilterBarProps {
  filter: HostFilterState;
  onFilterChange: (patch: Partial<HostFilterState>) => void;
  tabCounts: Record<HostListTab, number>;
  agencies: AgencyEntity[];
  columnVisibility: HostColumnVisibility;
  onToggleColumn: (col: keyof HostColumnVisibility) => void;
  onExportCsv: () => void;
  onClearFilters: () => void;
  activeFilterCount: number;
}

export const HostFilterBar: React.FC<HostFilterBarProps> = ({
  filter,
  onFilterChange,
  tabCounts,
  agencies,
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

  const tabs: { id: HostListTab; label: string }[] = [
    { id: "ALL", label: "All Hosts" },
    { id: "INDIVIDUAL", label: "Individual" },
    { id: "UNDER_AGENCY", label: "Under Agency" },
    { id: "PENDING_VERIFICATION", label: "Pending Verification" },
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
              <span>{tab.label}</span>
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

      {/* Controls & Selects Row */}
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 shadow-md">
        {/* Search */}
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search host name, code, @username..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2 text-xs bg-[#130538] border border-[#362168] focus:border-[#6DF8FB] rounded-xl text-white placeholder-slate-500 focus:outline-none transition-colors"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2 flex-1 justify-start lg:justify-end">
          {/* Account Status Select */}
          <div className="w-36">
            <Select
              value={filter.accountStatus}
              onValueChange={(val) =>
                onFilterChange({
                  accountStatus: val as HostAccountStatus | "ALL",
                  page: 1,
                })
              }
            >
              <SelectTrigger className="w-full h-8 text-xs bg-[#130538] border-[#362168] text-slate-200">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent className="bg-[#1F1142] border-[#362168] text-slate-200">
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="banned">Banned</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Verification Status Select */}
          <div className="w-40">
            <Select
              value={filter.verificationStatus}
              onValueChange={(val) =>
                onFilterChange({
                  verificationStatus: val as VerificationStatus | "ALL",
                  page: 1,
                })
              }
            >
              <SelectTrigger className="w-full h-8 text-xs bg-[#130538] border-[#362168] text-slate-200">
                <SelectValue placeholder="All Verifications" />
              </SelectTrigger>
              <SelectContent className="bg-[#1F1142] border-[#362168] text-slate-200">
                <SelectItem value="ALL">All Verifications</SelectItem>
                <SelectItem value="pending">Pending Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="resubmission_required">Resubmit Req.</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Agency Affiliation Picker */}
          <div className="w-44">
            <Select
              value={filter.agencyId}
              onValueChange={(val) =>
                onFilterChange({ agencyId: val, page: 1 })
              }
            >
              <SelectTrigger className="w-full h-8 text-xs bg-[#130538] border-[#362168] text-slate-200 truncate">
                <SelectValue placeholder="All Agencies" />
              </SelectTrigger>
              <SelectContent className="bg-[#1F1142] border-[#362168] text-slate-200 max-h-56">
                <SelectItem value="ALL">All Agencies & Types</SelectItem>
                <SelectItem value="INDIVIDUAL">Individual Only</SelectItem>
                {agencies.map((agn) => (
                  <SelectItem key={agn.id} value={agn.id}>
                    {agn.name}
                  </SelectItem>
                ))}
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
              <div className="absolute right-0 top-10 w-48 rounded-xl bg-[#1F1142] border border-[#362168] shadow-2xl p-2 z-50 space-y-1">
                {(Object.keys(columnVisibility) as (keyof HostColumnVisibility)[]).map(
                  (col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => onToggleColumn(col)}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs text-left rounded-lg hover:bg-[#2A1A50] text-slate-300 capitalize cursor-pointer"
                    >
                      <span>{col}</span>
                      {columnVisibility[col] && (
                        <Check className="w-3.5 h-3.5 text-[#6DF8FB]" />
                      )}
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
          {filter.accountStatus !== "ALL" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] bg-[#2A1A50] border border-[#362168] text-white">
              Status: {filter.accountStatus}
              <X
                className="w-3 h-3 cursor-pointer text-slate-400 hover:text-white"
                onClick={() => onFilterChange({ accountStatus: "ALL", page: 1 })}
              />
            </span>
          )}
          {filter.verificationStatus !== "ALL" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] bg-[#2A1A50] border border-[#362168] text-white">
              Verification: {filter.verificationStatus}
              <X
                className="w-3 h-3 cursor-pointer text-slate-400 hover:text-white"
                onClick={() => onFilterChange({ verificationStatus: "ALL", page: 1 })}
              />
            </span>
          )}
          {filter.agencyId !== "ALL" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] bg-[#2A1A50] border border-[#362168] text-white">
              Agency: {filter.agencyId === "INDIVIDUAL" ? "Individual Only" : agencies.find(a => a.id === filter.agencyId)?.name || filter.agencyId}
              <X
                className="w-3 h-3 cursor-pointer text-slate-400 hover:text-white"
                onClick={() => onFilterChange({ agencyId: "ALL", page: 1 })}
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
