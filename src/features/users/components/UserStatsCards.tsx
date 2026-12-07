import { Ban, Clock3, MailWarning, ShieldCheck, Users } from "lucide-react";
import type {
  DashboardUserStatus,
  DashboardUserStatusCounts,
} from "@/api/usersApi";

interface UserStatsCardsProps {
  counts?: DashboardUserStatusCounts;
  isLoading: boolean;
  selectedStatus: DashboardUserStatus;
  onSelectStatus: (status: DashboardUserStatus) => void;
}

const numberFormatter = new Intl.NumberFormat("en-US");

export function UserStatsCards({
  counts,
  isLoading,
  selectedStatus,
  onSelectStatus,
}: UserStatsCardsProps) {
  const cards: {
    status: DashboardUserStatus;
    label: string;
    icon: typeof Users;
    color: string;
    accent: string;
  }[] = [
    { status: "all", label: "All users", icon: Users, color: "text-sky-300", accent: "bg-sky-400/10" },
    {
      status: "active",
      label: "Active",
      icon: ShieldCheck,
      color: "text-emerald-300",
      accent: "bg-emerald-400/10",
    },
    { status: "banned", label: "Banned", icon: Ban, color: "text-rose-300", accent: "bg-rose-400/10" },
    {
      status: "suspended",
      label: "Suspended",
      icon: Clock3,
      color: "text-amber-300",
      accent: "bg-amber-400/10",
    },
    {
      status: "unverified",
      label: "Unverified",
      icon: MailWarning,
      color: "text-amber-300",
      accent: "bg-amber-400/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
      {cards.map(({ status, label, icon: Icon, color, accent }) => (
        <button
          key={status}
          type="button"
          onClick={() => onSelectStatus(status)}
          aria-pressed={selectedStatus === status}
          className={`rounded-2xl border p-4 text-left transition-colors ${
            selectedStatus === status
              ? "border-[#6DF8FB]/50 bg-[#21164a] shadow-[0_0_24px_rgba(109,248,251,0.06)]"
              : "border-[#362168] bg-[#1F1142] hover:border-[#6DF8FB]/25"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-slate-400">{label}</span>
            <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${accent}`}>
              <Icon className={`h-4 w-4 ${color}`} />
            </span>
          </div>
          <span className="mt-3 block text-2xl font-bold tracking-tight text-white">
            {isLoading ? (
              <span className="inline-block h-7 w-16 animate-pulse rounded bg-white/10" />
            ) : counts ? (
              numberFormatter.format(counts[status] ?? 0)
            ) : (
              "—"
            )}
          </span>
          <span className="mt-1 block text-[11px] text-slate-500">
            {selectedStatus === status ? "Currently selected" : "Click to filter"}
          </span>
        </button>
      ))}
    </div>
  );
}
