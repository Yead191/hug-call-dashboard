import React from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { EmptyState } from "../EmptyState";
import { cn } from "@/lib/utils";

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSortChange?: (field: string) => void;
  className?: string;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  isLoading = false,
  isEmpty = false,
  emptyTitle,
  emptyDescription,
  sortBy,
  sortOrder,
  onSortChange,
  className,
}: DataTableProps<TData, TValue>) {
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
  });

  return (
    <div
      className={cn(
        "rounded-xl border border-[#362168] bg-[#1F1142] overflow-hidden shadow-xl",
        className
      )}
    >
      <div className="overflow-x-auto min-h-[300px]">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                className="border-b border-[#362168] bg-[#2A1A50]/70 text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                {headerGroup.headers.map((header) => {
                  const canSort = onSortChange && header.column.id !== "actions";
                  const isSorted = sortBy === header.column.id;

                  return (
                    <th
                      key={header.id}
                      className="py-3 px-4 select-none"
                    >
                      {header.isPlaceholder ? null : (
                        <div
                          className={cn(
                            "inline-flex items-center gap-1.5",
                            canSort && "cursor-pointer hover:text-[#6DF8FB] transition-colors"
                          )}
                          onClick={() => canSort && onSortChange(header.column.id)}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {canSort && (
                            <span className="text-slate-400">
                              {isSorted ? (
                                sortOrder === "asc" ? (
                                  <ArrowUp className="w-3.5 h-3.5 text-[#6DF8FB]" />
                                ) : (
                                  <ArrowDown className="w-3.5 h-3.5 text-[#6DF8FB]" />
                                )
                              ) : (
                                <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />
                              )}
                            </span>
                          )}
                        </div>
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>

          <tbody className="divide-y divide-[#362168]/50">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, rIdx) => (
                <tr key={rIdx} className="animate-pulse">
                  {columns.map((_, cIdx) => (
                    <td key={cIdx} className="py-4 px-4">
                      <div className="h-4 bg-[#2A1A50] rounded w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : isEmpty || table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-8">
                  <EmptyState
                    title={emptyTitle}
                    description={emptyDescription}
                  />
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-[#2A1A50]/40 transition-colors group text-slate-200"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="py-3.5 px-4 align-middle">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DataTable;
