import React from "react";
import { Check } from "lucide-react";
import { AdminPermissionKey } from "../types/admin.types";
import { PERMISSION_OPTIONS } from "../mock/mockAdmins";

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
  const togglePermission = (key: AdminPermissionKey) => {
    if (readOnly || !onChange) return;
    if (selectedPermissions.includes(key)) {
      onChange(selectedPermissions.filter((k) => k !== key));
    } else {
      onChange([...selectedPermissions, key]);
    }
  };

  const handleSelectAll = () => {
    if (readOnly || !onChange) return;
    onChange(PERMISSION_OPTIONS.map((opt) => opt.key));
  };

  const handleClearAll = () => {
    if (readOnly || !onChange) return;
    onChange([]);
  };

  const handleApplyPreset = (presetKeys: AdminPermissionKey[]) => {
    if (readOnly || !onChange) return;
    onChange(presetKeys);
  };

  return (
    <div className={`space-y-3.5 ${className}`}>
      {/* Header and Quick Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-bold text-white tracking-wide">Permission</h4>

        {!readOnly && onChange && (
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-[#6DF8FB] hover:underline font-medium transition-colors"
            >
              Select All
            </button>
            <span className="text-slate-600">•</span>
            <button
              type="button"
              onClick={handleClearAll}
              className="text-slate-400 hover:text-white transition-colors"
            >
              Clear
            </button>
            <span className="text-slate-600">•</span>
            <button
              type="button"
              onClick={() =>
                handleApplyPreset([
                  "user_management",
                  "host_management",
                  "reports_moderation",
                  "host_verification",
                  "streams_rooms",
                ])
              }
              className="text-purple-300 hover:text-purple-200 transition-colors"
            >
              Moderator
            </button>
            <span className="text-slate-600">•</span>
            <button
              type="button"
              onClick={() => handleApplyPreset(["finance", "diamond_economy"])}
              className="text-pink-300 hover:text-pink-200 transition-colors"
            >
              Finance
            </button>
          </div>
        )}
      </div>

      {/* Permissions Grid - matching Figma screenshot */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5 pt-1">
        {PERMISSION_OPTIONS.map((option) => {
          const isChecked = selectedPermissions.includes(option.key);

          return (
            <div
              key={option.key}
              onClick={() => togglePermission(option.key)}
              className={`flex items-center gap-3 select-none ${
                readOnly
                  ? "cursor-default"
                  : "cursor-pointer group hover:opacity-95 transition-opacity"
              }`}
            >
              {/* Circular Cyan Check Indicator */}
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center transition-all shrink-0 ${
                  isChecked
                    ? "bg-[#6DF8FB] shadow-[0_0_8px_rgba(109,248,251,0.4)]"
                    : "border border-slate-600/70 bg-[#130538]/60 group-hover:border-slate-400"
                }`}
              >
                {isChecked && (
                  <Check className="w-3.5 h-3.5 text-[#130538] stroke-[3]" />
                )}
              </div>

              {/* Label */}
              <div className="min-w-0">
                <span
                  className={`text-sm transition-colors ${
                    isChecked
                      ? "text-slate-100 font-medium"
                      : "text-slate-400 group-hover:text-slate-200"
                  }`}
                >
                  {option.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
