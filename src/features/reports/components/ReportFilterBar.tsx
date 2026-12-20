import React, { useEffect, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import {
  REASON_LABEL,
  ReportReason,
  ReportsFilterState,
  ReportStatus,
  ReportTab,
  ReportTargetType,
  TARGET_LABEL,
} from "../types/report.types";

interface ReportFilterBarProps {
  filters: ReportsFilterState;
  onChange: (patch: Partial<ReportsFilterState>) => void;
  onReset: () => void;
  counts?: Record<ReportStatus, number>;
  totalResults: number;
}

const TABS: Array<{ id: ReportTab; label: string }> = [
  { id: "PENDING", label: "Pending" },
  { id: "RESOLVED", label: "Resolved" },
  { id: "DISMISSED", label: "Dismissed" },
  { id: "ALL", label: "All" },
];
const TARGET_TYPES = Object.keys(TARGET_LABEL) as ReportTargetType[];
const REASONS = Object.keys(REASON_LABEL) as ReportReason[];

const selectClass =
  "h-10 rounded-xl border border-[#362168] bg-[#130538] px-3 text-xs text-slate-200 outline-none focus:border-[#6DF8FB]";

export const ReportFilterBar: React.FC<ReportFilterBarProps> = ({
  filters,
  onChange,
  onReset,
  counts,
  totalResults,
}) => {
  const [searchInput, setSearchInput] = useState(filters.searchTerm);

  useEffect(() => {
    if (searchInput === filters.searchTerm) return;
    const timer = setTimeout(() => onChange({ searchTerm: searchInput, page: 1 }), 300);
    return () => clearTimeout(timer);
  }, [searchInput, filters.searchTerm, onChange]);

  const hasFilters =
    !!filters.searchTerm || !!filters.targetType || !!filters.reason || filters.tab !== "PENDING";

  return (
    <div className="space-y-4 rounded-2xl border border-[#362168] bg-[#1F1142] p-4 shadow-lg sm:p-5">
      <div className="flex flex-wrap gap-2 border-b border-[#362168]/60 pb-3">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => onChange({ tab: id, page: 1 })}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              filters.tab === id
                ? "bg-[#6DF8FB] text-[#130538]"
                : "border border-[#362168] bg-[#130538] text-slate-300 hover:text-white"
            }`}
          >
            {label}
            {id !== "ALL" && (
              <span
                className={`rounded-full px-1.5 text-[10px] ${filters.tab === id ? "bg-[#130538] text-[#6DF8FB]" : "bg-[#2A1A50] text-slate-400"}`}
              >
                {counts?.[id] ?? "—"}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_180px_180px_auto]">
        <label className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            aria-label="Search reporter or reported user"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search reporter or reported user…"
            className="h-10 w-full rounded-xl border border-[#362168] bg-[#130538] pl-10 pr-3 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#6DF8FB]"
          />
        </label>
        <select
          aria-label="Target type"
          className={selectClass}
          value={filters.targetType}
          onChange={(event) =>
            onChange({ targetType: event.target.value as ReportTargetType | "", page: 1 })
          }
        >
          <option value="">All target types</option>
          {TARGET_TYPES.map((type) => (
            <option key={type} value={type}>
              {TARGET_LABEL[type]}
            </option>
          ))}
        </select>
        <select
          aria-label="Report reason"
          className={selectClass}
          value={filters.reason}
          onChange={(event) =>
            onChange({ reason: event.target.value as ReportReason | "", page: 1 })
          }
        >
          <option value="">All reasons</option>
          {REASONS.map((reason) => (
            <option key={reason} value={reason}>
              {REASON_LABEL[reason]}
            </option>
          ))}
        </select>
        {hasFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#362168] bg-[#2A1A50] px-3 text-xs font-semibold text-slate-300 hover:text-white"
            title="Reset filters"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        )}
      </div>
      <p className="px-1 text-xs text-slate-400">
        Showing <span className="font-bold text-[#6DF8FB]">{totalResults.toLocaleString()}</span>{" "}
        reports
      </p>
    </div>
  );
};
