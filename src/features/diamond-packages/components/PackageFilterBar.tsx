import React, { useEffect, useState } from "react";
import { Search, RotateCcw, Download, SlidersHorizontal, Check } from "lucide-react";
import {
  PackageColumnVisibility,
  PackageFilterState,
  PackageListTab,
  PackageSort,
} from "../types/diamondPackage.types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PackageFilterBarProps {
  filters: PackageFilterState;
  onChange: (patch: Partial<PackageFilterState>) => void;
  onReset: () => void;
  onExportCsv: () => void;
  tabCounts: Record<PackageListTab, number>;
  columnVisibility: PackageColumnVisibility;
  onToggleColumn: (column: keyof PackageColumnVisibility) => void;
  totalResults: number;
}

const TABS: Array<{ id: PackageListTab; label: string }> = [
  { id: "ALL", label: "All packages" },
  { id: "ACTIVE", label: "Live" },
  { id: "DISCOUNTED", label: "Discounted" },
  { id: "INACTIVE", label: "Hidden" },
];

const COLUMN_LABELS: Record<keyof PackageColumnVisibility, string> = {
  package: "Package",
  diamonds: "Diamonds",
  price: "Price",
  discount: "Discount",
  order: "Store order",
  status: "Status",
};

export const PackageFilterBar: React.FC<PackageFilterBarProps> = ({
  filters,
  onChange,
  onReset,
  onExportCsv,
  tabCounts,
  columnVisibility,
  onToggleColumn,
  totalResults,
}) => {
  const [searchInput, setSearchInput] = useState(filters.search);
  const [showColMenu, setShowColMenu] = useState(false);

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

  const hasActiveFilters = filters.search !== "" || filters.tab !== "ALL" || filters.sortBy !== "store_order";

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
            placeholder="Search by package name or code (DP-1001)..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-[#6DF8FB] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-[150px]">
            <Select
              value={filters.sortBy}
              onValueChange={(value) => onChange({ sortBy: value as PackageSort, page: 1 })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="store_order">Store order</SelectItem>
                <SelectItem value="diamonds">Most diamonds</SelectItem>
                <SelectItem value="price">Highest sale price</SelectItem>
                <SelectItem value="discount">Biggest saving</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowColMenu((open) => !open)}
              className="p-2 text-slate-300 hover:text-white bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] rounded-xl transition-colors cursor-pointer"
              title="Columns"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
            {showColMenu && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setShowColMenu(false)} />
                <div className="absolute right-0 top-12 z-30 w-44 rounded-2xl bg-[#130538] border border-[#362168] shadow-2xl p-2.5 space-y-1 text-xs">
                  <div className="font-bold text-slate-300 px-2 py-1">Columns</div>
                  {(Object.keys(COLUMN_LABELS) as Array<keyof PackageColumnVisibility>).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onToggleColumn(key)}
                      className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-slate-300 hover:bg-[#2A1A50] hover:text-white transition-colors cursor-pointer"
                    >
                      <span>{COLUMN_LABELS[key]}</span>
                      {columnVisibility[key] && <Check className="w-3.5 h-3.5 text-[#6DF8FB]" />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-300 hover:text-white bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] rounded-xl transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#6DF8FB]" />
            <span className="hidden sm:inline">Export</span>
          </button>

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
        Showing <span className="font-bold text-[#6DF8FB]">{totalResults}</span> package
        {totalResults === 1 ? "" : "s"} · prices in BDT
      </div>
    </div>
  );
};
