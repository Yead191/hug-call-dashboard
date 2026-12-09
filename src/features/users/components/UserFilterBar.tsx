import { ArrowDown, ArrowUp, RotateCcw, Search, X } from "lucide-react";
import type {
  DashboardUserGender,
  DashboardUserListFilters,
  DashboardUserRole,
  DashboardUserStatus,
  DashboardUserStatusCounts,
} from "@/api/usersApi";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface UserFilterBarProps {
  status: DashboardUserStatus;
  counts?: DashboardUserStatusCounts;
  searchDraft: string;
  role: DashboardUserRole | "";
  gender: DashboardUserGender | "";
  sortBy: DashboardUserListFilters["sortBy"];
  sortOrder: DashboardUserListFilters["sortOrder"];
  onStatusChange: (status: DashboardUserStatus) => void;
  onSearchChange: (value: string) => void;
  onRoleChange: (role: DashboardUserRole | "") => void;
  onGenderChange: (gender: DashboardUserGender | "") => void;
  onSortByChange: (sortBy: DashboardUserListFilters["sortBy"]) => void;
  onSortOrderChange: (sortOrder: DashboardUserListFilters["sortOrder"]) => void;
  onClearFilters: () => void;
}

const numberFormatter = new Intl.NumberFormat("en-US");

const tabs: { value: DashboardUserStatus; label: string }[] = [
  { value: "all", label: "All users" },
  { value: "active", label: "Active" },
  { value: "banned", label: "Banned" },
  { value: "suspended", label: "Suspended" },
  { value: "unverified", label: "Unverified" },
];
const roles: DashboardUserRole[] = ["USER", "HOST", "AGENCY"];
const genders: DashboardUserGender[] = ["MALE", "FEMALE"];
const sortOptions: DashboardUserListFilters["sortBy"][] = [
  "createdAt",
  "name",
  "coins",
  "diamonds",
  "level",
];

export function UserFilterBar({
  status,
  counts,
  searchDraft,
  role,
  gender,
  sortBy,
  sortOrder,
  onStatusChange,
  onSearchChange,
  onRoleChange,
  onGenderChange,
  onSortByChange,
  onSortOrderChange,
  onClearFilters,
}: UserFilterBarProps) {
  const hasFilters =
    searchDraft.trim().length > 0 ||
    role !== "" ||
    gender !== "" ||
    sortBy !== "createdAt" ||
    sortOrder !== "desc" ||
    status !== "all";

  return (
    <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[#362168] px-3 pt-2">
        {tabs.map((tab) => {
          const selected = status === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => onStatusChange(tab.value)}
              aria-pressed={selected}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-xs font-semibold transition-colors ${
                selected
                  ? "border-[#6DF8FB] text-[#6DF8FB]"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] ${
                  selected
                    ? "bg-[#6DF8FB]/15 text-[#6DF8FB]"
                    : "border border-[#362168] bg-[#130538] text-slate-400"
                }`}
              >
                {counts ? numberFormatter.format(counts[tab.value]) : "—"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 p-4 xl:flex-row xl:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={searchDraft}
            maxLength={100}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search name, email or phone"
            aria-label="Search users by name, email or phone"
            className="h-10 w-full rounded-xl border border-[#362168] bg-[#130538] pl-10 pr-10 text-sm text-white outline-none transition-colors placeholder:text-slate-500 focus:border-[#6DF8FB]/60"
          />
          {searchDraft && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition-colors hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={role || "all"}
            onValueChange={(value) =>
              onRoleChange(roles.find((roleValue) => roleValue === value) ?? "")
            }
          >
            <SelectTrigger className="h-10 w-[145px] border-[#362168] bg-[#130538] text-xs text-white">
              <SelectValue placeholder="All roles" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              <SelectItem value="USER">User</SelectItem>
              <SelectItem value="HOST">Host</SelectItem>
              <SelectItem value="AGENCY">Agency</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={gender || "all"}
            onValueChange={(value) =>
              onGenderChange(genders.find((genderValue) => genderValue === value) ?? "")
            }
          >
            <SelectTrigger className="h-10 w-[145px] border-[#362168] bg-[#130538] text-xs text-white">
              <SelectValue placeholder="All genders" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All genders</SelectItem>
              <SelectItem value="MALE">Male</SelectItem>
              <SelectItem value="FEMALE">Female</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={sortBy}
            onValueChange={(value) => {
              const nextSortBy = sortOptions.find((option) => option === value);
              if (nextSortBy) onSortByChange(nextSortBy);
            }}
          >
            <SelectTrigger className="h-10 w-[155px] border-[#362168] bg-[#130538] text-xs text-white">
              <SelectValue placeholder="Sort users" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">Date joined</SelectItem>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="coins">Coin balance</SelectItem>
              <SelectItem value="diamonds">Diamond balance</SelectItem>
              <SelectItem value="level">Level</SelectItem>
            </SelectContent>
          </Select>

          <button
            type="button"
            onClick={() => onSortOrderChange(sortOrder === "desc" ? "asc" : "desc")}
            aria-label={`Sort ${sortOrder === "desc" ? "ascending" : "descending"}`}
            title={sortOrder === "desc" ? "Descending order" : "Ascending order"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#362168] bg-[#130538] text-slate-300 transition-colors hover:border-[#6DF8FB]/40 hover:text-white"
          >
            {sortOrder === "desc" ? (
              <ArrowDown className="h-4 w-4" />
            ) : (
              <ArrowUp className="h-4 w-4" />
            )}
          </button>

          {hasFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#362168] px-3 text-xs font-medium text-slate-300 transition-colors hover:border-rose-400/40 hover:text-rose-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
