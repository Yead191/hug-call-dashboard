import { Check } from "lucide-react";
import type { AdminPermission, AdminPermissionOption } from "../types/admin.types";

interface AdminPermissionSelectorProps {
  options: AdminPermissionOption[];
  selectedPermissions: AdminPermission[];
  onChange: (permissions: AdminPermission[]) => void;
}

export function AdminPermissionSelector({
  options,
  selectedPermissions,
  onChange,
}: AdminPermissionSelectorProps) {
  const allSelected = options.length > 0 && selectedPermissions.length === options.length;

  const toggle = (permission: AdminPermission) => {
    onChange(
      selectedPermissions.includes(permission)
        ? selectedPermissions.filter((item) => item !== permission)
        : [...selectedPermissions, permission]
    );
  };

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-white">Page access</h4>
          <p className="mt-1 text-xs text-slate-400">
            {selectedPermissions.length} of {options.length} pages selected
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <button
            type="button"
            disabled={options.length === 0 || allSelected}
            onClick={() => onChange(options.map(({ key }) => key))}
            className="font-medium text-cyan-200 hover:text-cyan-100 disabled:opacity-40"
          >
            Select all
          </button>
          <button
            type="button"
            disabled={selectedPermissions.length === 0}
            onClick={() => onChange([])}
            className="font-medium text-slate-400 hover:text-white disabled:opacity-40"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
        {options.map((option) => {
          const checked = selectedPermissions.includes(option.key);
          return (
            <button
              key={option.key}
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => toggle(option.key)}
              className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                checked
                  ? "border-cyan-300/30 bg-cyan-400/[0.08]"
                  : "border-[#362168] bg-[#130538]/50 hover:border-cyan-300/20"
              }`}
            >
              <span
                className={`grid h-4 w-4 shrink-0 place-items-center rounded border ${
                  checked
                    ? "border-cyan-300 bg-cyan-300 text-[#130538]"
                    : "border-slate-600 bg-[#130538]"
                }`}
              >
                {checked && <Check className="h-3 w-3 stroke-[3]" />}
              </span>
              <span className="text-xs font-medium text-slate-200">{option.label}</span>
            </button>
          );
        })}
      </div>
      {!options.length && (
        <p className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-3 text-xs text-amber-200">
          Permission options are unavailable. Retry loading them before saving.
        </p>
      )}
    </section>
  );
}
