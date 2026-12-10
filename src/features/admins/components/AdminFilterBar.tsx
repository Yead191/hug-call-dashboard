import { useState } from "react";
import { Check, ChevronDown, RotateCcw, Search } from "lucide-react";
import type { AdminPermissionOption, AdminFilterState } from "../types/admin.types";

interface Props {
  filters: AdminFilterState;
  permissionOptions: AdminPermissionOption[];
  onChange: (filters: AdminFilterState) => void;
  onReset: () => void;
  totalResults: number;
}

export function AdminFilterBar({
  filters,
  permissionOptions,
  onChange,
  onReset,
  totalResults,
}: Props) {
  const [permissionsOpen, setPermissionsOpen] = useState(false);
  const hasFilters = Boolean(filters.search || filters.status !== "all" || filters.permissions.length);
  const togglePermission = (key: AdminPermissionOption["key"]) => {
    const permissions = filters.permissions.includes(key)
      ? filters.permissions.filter((permission) => permission !== key)
      : [...filters.permissions, key];
    onChange({ ...filters, permissions });
  };

  return (
    <section className="space-y-3 rounded-2xl border border-[#362168] bg-[#1F1142] p-3.5 shadow-lg sm:p-4">
      <div className="flex flex-col gap-2.5 lg:flex-row">
        <label className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={filters.search}
            onChange={(event) => onChange({ ...filters, search: event.target.value })}
            placeholder="Search by name or email"
            aria-label="Search sub admins"
            className="h-10 w-full rounded-xl border border-[#362168] bg-[#130538] pl-10 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-300/50"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          <select
            value={filters.status}
            onChange={(event) =>
              onChange({ ...filters, status: event.target.value as AdminFilterState["status"] })
            }
            aria-label="Filter by status"
            className="h-10 min-w-32 rounded-xl border border-[#362168] bg-[#130538] px-3 text-xs font-medium text-slate-200 outline-none focus:border-cyan-300/50"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>

          <div className="relative">
            <button
              type="button"
              onClick={() => setPermissionsOpen((open) => !open)}
              aria-expanded={permissionsOpen}
              className="inline-flex h-10 min-w-44 items-center justify-between gap-3 rounded-xl border border-[#362168] bg-[#130538] px-3 text-xs font-medium text-slate-200 hover:border-cyan-300/40"
            >
              <span className="truncate">
                {filters.permissions.length
                  ? `Has all of (${filters.permissions.length})`
                  : "Any permissions"}
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
            </button>
            {permissionsOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close permission filters"
                  onClick={() => setPermissionsOpen(false)}
                  className="fixed inset-0 z-10 cursor-default"
                />
                <div className="absolute right-0 z-20 mt-2 max-h-72 w-64 overflow-y-auto rounded-xl border border-[#493274] bg-[#180b36] p-2 shadow-2xl">
                  <p className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Has all of
                  </p>
                  {permissionOptions.map(({ key, label }) => {
                    const checked = filters.permissions.includes(key);
                    return (
                      <button
                        key={key}
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => togglePermission(key)}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs text-slate-200 hover:bg-white/5"
                      >
                        <span className={`grid h-4 w-4 place-items-center rounded border ${checked ? "border-cyan-300 bg-cyan-300 text-[#130538]" : "border-slate-600"}`}>
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                        {label}
                      </button>
                    );
                  })}
                  {!permissionOptions.length && (
                    <p className="p-3 text-xs text-slate-500">Permission options unavailable.</p>
                  )}
                  {filters.permissions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onChange({ ...filters, permissions: [] })}
                      className="mt-1 w-full border-t border-[#362168] px-2 pt-2 text-left text-xs text-cyan-200 hover:text-cyan-100"
                    >
                      Clear selected permissions
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#362168] bg-[#2A1A50] px-3 text-xs font-medium text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}
        </div>
      </div>
      <p className="px-1 text-xs text-slate-500">
        {totalResults} {totalResults === 1 ? "sub admin" : "sub admins"} on this page
      </p>
    </section>
  );
}
