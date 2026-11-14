import React from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { PaginationMeta } from "@/services/api/api.types";
import { APP_CONFIG } from "@/config/app.config";

export interface DataTablePaginationProps {
  meta?: PaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  disabled?: boolean;
}

export const DataTablePagination: React.FC<DataTablePaginationProps> = ({
  meta,
  onPageChange,
  onLimitChange,
  disabled = false,
}) => {
  if (!meta) return null;

  const { page, limit, total, totalPages } = meta;
  const startRecord = total === 0 ? 0 : (page - 1) * limit + 1;
  const endRecord = Math.min(page * limit, total);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-3 px-4 border-t border-[#362168] bg-[#1F1142]/50 text-xs text-slate-300 rounded-b-xl">
      <div className="flex items-center gap-2">
        <span>Rows per page:</span>
        <select
          value={limit}
          disabled={disabled}
          onChange={(e) => onLimitChange(Number(e.target.value))}
          className="bg-[#2A1A50] border border-[#362168] text-white rounded px-2 py-1 text-xs focus:outline-none focus:border-[#6DF8FB] cursor-pointer disabled:opacity-50"
        >
          {APP_CONFIG.pageSizeOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <span className="ml-2 text-slate-400">
          Showing <strong className="text-white">{startRecord}</strong> to{" "}
          <strong className="text-white">{endRecord}</strong> of{" "}
          <strong className="text-[#6DF8FB]">{total}</strong> records
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="mr-2 text-slate-400">
          Page <strong className="text-white">{page}</strong> of{" "}
          <strong className="text-white">{totalPages}</strong>
        </span>

        <button
          type="button"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(1)}
          className="p-1.5 rounded-lg bg-[#2A1A50] border border-[#362168] text-slate-300 hover:text-white hover:bg-[#362168] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          aria-label="First page"
        >
          <ChevronsLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="p-1.5 rounded-lg bg-[#2A1A50] border border-[#362168] text-slate-300 hover:text-white hover:bg-[#362168] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="p-1.5 rounded-lg bg-[#2A1A50] border border-[#362168] text-slate-300 hover:text-white hover:bg-[#362168] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          aria-label="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(totalPages)}
          className="p-1.5 rounded-lg bg-[#2A1A50] border border-[#362168] text-slate-300 hover:text-white hover:bg-[#362168] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          aria-label="Last page"
        >
          <ChevronsRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default DataTablePagination;
