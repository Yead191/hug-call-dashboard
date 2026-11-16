import React, { useState, useEffect } from "react";
import { Search, Download, X, Eye, Check, SlidersHorizontal } from "lucide-react";
import {
  UserFilterState,
  UserListTab,
  UserColumnVisibility,
  UserAccountStatus,
  UserGender,
} from "../types/user.types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface UserFilterBarProps {
  filter: UserFilterState;
  onFilterChange: (patch: Partial<UserFilterState>) => void;
  tabCounts: Record<UserListTab, number>;
  columnVisibility: UserColumnVisibility;
  onToggleColumn: (col: keyof UserColumnVisibility) => void;
  onExportCsv: () => void;
  onClearFilters: () => void;
  activeFilterCount: number;
}

export const UserFilterBar: React.FC<UserFilterBarProps> = ({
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

  const tabs: { id: UserListTab; label: string }[] = [
    { id: "ALL", label: "All Users" },
    { id: "ACTIVE", label: "Active" },
    { id: "SUSPENDED", label: "Suspended" },
    { id: "BANNED", label: "Banned" },
    { id: "UNVERIFIED_EMAIL", label: "Unverified Email" },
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
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search by name, @username, code, email, phone..."
            className="w-full pl-10 pr-9 py-2 text-xs bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB] transition-colors"
          />
          {localSearch && (
            <button
              type="button"
              onClick={() => {
                setLocalSearch("");
                onFilterChange({ search: "", page: 1 });
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Dropdowns with Shadcn UI Select */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Account Status Filter */}
          <div className="w-[140px]">
            <Select
              value={filter.status}
              onValueChange={(val) =>
                onFilterChange({ status: val as UserAccountStatus | "ALL", page: 1 })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="banned">Banned</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Email Verification Filter */}
          <div className="w-[155px]">
            <Select
              value={filter.emailVerified}
              onValueChange={(val) =>
                onFilterChange({
                  emailVerified: val as "ALL" | "VERIFIED" | "UNVERIFIED",
                  page: 1,
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Email Verification" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Email Status</SelectItem>
                <SelectItem value="VERIFIED">Verified Only</SelectItem>
                <SelectItem value="UNVERIFIED">Unverified Only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Gender Filter */}
          <div className="w-[130px]">
            <Select
              value={filter.gender}
              onValueChange={(val) =>
                onFilterChange({ gender: val as UserGender | "ALL", page: 1 })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All Genders" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Genders</SelectItem>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sort By Filter */}
          <div className="w-[165px]">
            <Select
              value={filter.sortBy}
              onValueChange={(val) =>
                onFilterChange({
                  sortBy: val as UserFilterState["sortBy"],
                  page: 1,
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="registeredAt">Newest Joined</SelectItem>
                <SelectItem value="availableDiamonds">Highest Diamonds</SelectItem>
                <SelectItem value="spentDiamonds">Highest Spent</SelectItem>
                <SelectItem value="gaveCallCount">Most Calls</SelectItem>
                <SelectItem value="reportCount">Most Reports</SelectItem>
                <SelectItem value="fullName">Name (A-Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Column Visibility Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowColumnsMenu((prev) => !prev)}
              className="p-2 text-xs font-semibold text-slate-300 hover:text-white bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Toggle column visibility"
            >
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Columns</span>
            </button>

            {showColumnsMenu && (
              <div className="absolute right-0 top-full mt-2 w-48 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-2xl p-2 z-30 space-y-1 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-2 py-1 text-[11px] font-bold text-slate-400 border-b border-[#362168]">
                  Visible Columns
                </div>
                {(
                  [
                    { key: "user", label: "User Identity" },
                    { key: "contact", label: "Contact & Location" },
                    { key: "demographics", label: "Age & Gender" },
                    { key: "diamonds", label: "Diamond Balances" },
                    { key: "riskTier", label: "Risk Tier" },
                    { key: "activity", label: "Calls & Reports" },
                    { key: "emailVerified", label: "Email Verification" },
                    { key: "status", label: "Account Status" },
                    { key: "registered", label: "Registration Date" },
                  ] as const
                ).map((col) => (
                  <button
                    key={col.key}
                    type="button"
                    onClick={() => onToggleColumn(col.key)}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                  >
                    <span>{col.label}</span>
                    {columnVisibility[col.key] && (
                      <Check className="w-3.5 h-3.5 text-[#6DF8FB]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Export CSV Button */}
          <button
            type="button"
            onClick={onExportCsv}
            className="p-2 text-xs font-semibold text-slate-300 hover:text-white bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Export filtered users to CSV"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <SlidersHorizontal className="w-3 h-3 text-[#6DF8FB]" />
            Active filters:
          </span>

          {filter.search && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-[#2A1A50] text-slate-200 border border-[#362168]">
              Search: &quot;{filter.search}&quot;
              <button
                type="button"
                onClick={() => {
                  setLocalSearch("");
                  onFilterChange({ search: "", page: 1 });
                }}
              >
                <X className="w-3 h-3 text-slate-400 hover:text-white" />
              </button>
            </span>
          )}

          {filter.status !== "ALL" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-[#2A1A50] text-slate-200 border border-[#362168]">
              Status: {filter.status}
              <button
                type="button"
                onClick={() => onFilterChange({ status: "ALL", page: 1 })}
              >
                <X className="w-3 h-3 text-slate-400 hover:text-white" />
              </button>
            </span>
          )}

          {filter.emailVerified !== "ALL" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-[#2A1A50] text-slate-200 border border-[#362168]">
              Email: {filter.emailVerified}
              <button
                type="button"
                onClick={() => onFilterChange({ emailVerified: "ALL", page: 1 })}
              >
                <X className="w-3 h-3 text-slate-400 hover:text-white" />
              </button>
            </span>
          )}

          {filter.gender !== "ALL" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-[#2A1A50] text-slate-200 border border-[#362168]">
              Gender: {filter.gender}
              <button
                type="button"
                onClick={() => onFilterChange({ gender: "ALL", page: 1 })}
              >
                <X className="w-3 h-3 text-slate-400 hover:text-white" />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={onClearFilters}
            className="text-xs text-[#6DF8FB] hover:underline font-bold ml-1 cursor-pointer"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
};
