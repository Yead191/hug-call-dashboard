import React from "react";
import { Search, RotateCcw } from "lucide-react";
import { AdminFilterState } from "../types/admin.types";
import { PERMISSION_OPTIONS } from "../config/adminPermissions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AdminFilterBarProps {
  filters: AdminFilterState;
  onChange: (filters: AdminFilterState) => void;
  onReset: () => void;
  totalResults: number;
}

export const AdminFilterBar: React.FC<AdminFilterBarProps> = ({
  filters,
  onChange,
  onReset,
  totalResults,
}) => {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...filters, search: e.target.value });
  };

  const handleRoleChange = (value: string) => {
    onChange({ ...filters, role: value as AdminFilterState["role"] });
  };

  const handleStatusChange = (value: string) => {
    onChange({ ...filters, status: value as AdminFilterState["status"] });
  };

  const handlePermissionChange = (value: string) => {
    onChange({ ...filters, permission: value as AdminFilterState["permission"] });
  };

  const hasActiveFilters =
    filters.search !== "" ||
    filters.role !== "ALL" ||
    filters.status !== "ALL" ||
    filters.permission !== "ALL";

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 shadow-lg space-y-3">
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={handleSearchChange}
            placeholder="Search admins by name, email, or department..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-[#6DF8FB] transition-colors"
          />
        </div>

        {/* Shadcn UI Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Role Filter */}
          <div className="w-[130px]">
            <Select value={filters.role} onValueChange={handleRoleChange}>
              <SelectTrigger>
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Roles</SelectItem>
                <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                <SelectItem value="ADMIN">Regular Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Status Filter */}
          <div className="w-[130px]">
            <Select value={filters.status} onValueChange={handleStatusChange}>
              <SelectTrigger>
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="INACTIVE">Inactive</SelectItem>
                <SelectItem value="SUSPENDED">Suspended</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Permission Filter */}
          <div className="w-[170px]">
            <Select value={filters.permission} onValueChange={handlePermissionChange}>
              <SelectTrigger>
                <SelectValue placeholder="All Permissions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Permissions</SelectItem>
                {PERMISSION_OPTIONS.map((opt) => (
                  <SelectItem key={opt.key} value={opt.key}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Reset Button */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] rounded-xl transition-all cursor-pointer"
              title="Reset all filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          Showing <span className="font-bold text-[#6DF8FB]">{totalResults}</span> administrator{totalResults === 1 ? "" : "s"}
        </span>
      </div>
    </div>
  );
};
