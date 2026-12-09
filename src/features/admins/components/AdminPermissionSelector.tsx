import React, { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import { AdminPermissionKey, AdminPermissionOption } from "../types/admin.types";
import { PERMISSION_OPTIONS } from "../config/adminPermissions";

interface AdminPermissionSelectorProps {
  selectedPermissions: AdminPermissionKey[];
  onChange?: (permissions: AdminPermissionKey[]) => void;
  readOnly?: boolean;
  className?: string;
}

export const AdminPermissionSelector: React.FC<AdminPermissionSelectorProps> = ({
  selectedPermissions,
  onChange,
  readOnly = false,
  className = "",
}) => {
  const [search, setSearch] = useState("");
  const matchingOptions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return PERMISSION_OPTIONS;
    return PERMISSION_OPTIONS.filter((option) =>
      `${option.label} ${option.description} ${option.key} ${option.category}`
        .toLowerCase()
        .includes(query)
    );
  }, [search]);
  const categories = [...new Set(matchingOptions.map((option) => option.category))];
  const selectedCount = PERMISSION_OPTIONS.filter((option) =>
    selectedPermissions.includes(option.key)
  ).length;
  const isDisabled = readOnly || !onChange;

  const togglePermission = (key: AdminPermissionKey) => {
    if (isDisabled || !onChange) return;
    if (selectedPermissions.includes(key)) {
      onChange(selectedPermissions.filter((permission) => permission !== key));
    } else {
      onChange([...selectedPermissions, key]);
    }
  };

  const renderPermission = (option: AdminPermissionOption) => {
    const isChecked = selectedPermissions.includes(option.key);
    return (
      <button
        key={option.key}
        type="button"
        role="checkbox"
        aria-checked={isChecked}
        disabled={isDisabled}
        onClick={() => togglePermission(option.key)}
        className={`flex min-h-[68px] w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
          isChecked
            ? "border-[#6DF8FB]/25 bg-[#6DF8FB]/[0.06]"
            : "border-[#362168] bg-[#1F1142]/60 hover:border-[#6DF8FB]/20 hover:bg-[#1F1142]"
        } disabled:cursor-default`}
      >
        <span
          className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border transition-colors ${
            isChecked
              ? "border-[#6DF8FB] bg-[#6DF8FB] text-[#130538]"
              : "border-slate-600 bg-[#130538]"
          }`}
        >
          {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
        </span>
        <span className="min-w-0">
          <span
            className={`block text-xs font-semibold ${isChecked ? "text-white" : "text-slate-300"}`}
          >
            {option.label}
          </span>
          <span className="mt-1 block text-[10px] leading-relaxed text-slate-500">
            {option.description}
          </span>
          <span className="mt-1 block font-mono text-[10px] text-slate-600">{option.key}</span>
        </span>
      </button>
    );
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold tracking-wide text-white">Page access</h4>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {selectedCount} of {PERMISSION_OPTIONS.length} pages selected
          </p>
        </div>
        {!isDisabled && (
          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => onChange?.(PERMISSION_OPTIONS.map((option) => option.key))}
              className="font-medium text-[#6DF8FB] transition-colors hover:underline"
            >
              Select all
            </button>
            <button
              type="button"
              onClick={() => onChange?.([])}
              className="font-medium text-slate-400 transition-colors hover:text-white"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search pages"
          aria-label="Search pages"
          className="h-9 w-full rounded-lg border border-[#362168] bg-[#130538] pl-9 pr-3 text-xs text-white outline-none placeholder:text-slate-500 focus:border-[#6DF8FB]/50"
        />
      </label>

      <div className="max-h-[42vh] space-y-5 overflow-y-auto pr-1">
        {categories.length === 0 ? (
          <p className="rounded-xl border border-[#362168] px-4 py-8 text-center text-xs text-slate-500">
            No pages match this search.
          </p>
        ) : (
          categories.map((category) => (
            <section key={category} className="space-y-2.5">
              <h5 className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                {category}
              </h5>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {matchingOptions
                  .filter((option) => option.category === category)
                  .map(renderPermission)}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
};
