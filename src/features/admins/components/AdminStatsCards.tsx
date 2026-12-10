import { ShieldCheck, UserRoundCheck, UserRoundX } from "lucide-react";
import type { SubAdminStats } from "@/api/adminApi";

export function AdminStatsCards({
  stats,
  isLoading,
}: {
  stats?: SubAdminStats;
  isLoading: boolean;
}) {
  const cards = [
    { label: "Total sub admins", value: stats?.total, icon: ShieldCheck, color: "text-cyan-200", bg: "bg-cyan-300/10" },
    { label: "Active", value: stats?.active, icon: UserRoundCheck, color: "text-emerald-300", bg: "bg-emerald-400/10" },
    { label: "Blocked", value: stats?.blocked, icon: UserRoundX, color: "text-rose-300", bg: "bg-rose-400/10" },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {cards.map(({ label, value, icon: Icon, color, bg }) => (
        <section key={label} className="flex items-center justify-between rounded-2xl border border-[#362168] bg-[#1F1142] p-4 shadow-lg sm:p-5">
          <div>
            <p className="text-xs font-medium text-slate-400">{label}</p>
            {isLoading ? (
              <div className="mt-2 h-7 w-14 animate-pulse rounded bg-white/10" />
            ) : (
              <p className="mt-1 text-2xl font-bold tracking-tight text-white">{value ?? "—"}</p>
            )}
          </div>
          <span className={`grid h-11 w-11 place-items-center rounded-xl ${bg} ${color}`}>
            <Icon className="h-5 w-5" />
          </span>
        </section>
      ))}
    </div>
  );
}
