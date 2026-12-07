import { CheckCircle2, EyeOff, Gem } from "lucide-react";
import type { CoinPackageStatusFilter } from "../types/diamondPackage.types";

interface PackageStatsCardsProps {
  total: number;
  active: number;
  hidden: number;
  isLoading: boolean;
  hasError: boolean;
  selectedFilter: CoinPackageStatusFilter;
  onSelectFilter: (filter: CoinPackageStatusFilter) => void;
}

const cards: {
  filter: CoinPackageStatusFilter;
  label: string;
  icon: typeof Gem;
  tone: string;
}[] = [
  { filter: "all", label: "All packages", icon: Gem, tone: "text-[#6DF8FB] bg-[#6DF8FB]/10" },
  { filter: "active", label: "Active in store", icon: CheckCircle2, tone: "text-emerald-300 bg-emerald-400/10" },
  { filter: "hidden", label: "Hidden", icon: EyeOff, tone: "text-slate-300 bg-slate-400/10" },
];

export function PackageStatsCards({
  total,
  active,
  hidden,
  isLoading,
  hasError,
  selectedFilter,
  onSelectFilter,
}: PackageStatsCardsProps) {
  const counts: Record<CoinPackageStatusFilter, number> = {
    all: total,
    active,
    hidden,
  };

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {cards.map(({ filter, label, icon: Icon, tone }) => (
        <button
          key={filter}
          type="button"
          onClick={() => onSelectFilter(filter)}
          aria-pressed={selectedFilter === filter}
          className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-colors ${
            selectedFilter === filter
              ? "border-[#6DF8FB]/45 bg-[#21164a]"
              : "border-[#362168] bg-[#1F1142] hover:border-[#6DF8FB]/25"
          }`}
        >
          <span>
            <span className="block text-xs font-medium text-slate-400">{label}</span>
            <span className="mt-2 block text-2xl font-bold tabular-nums text-white">
              {isLoading || hasError ? "—" : new Intl.NumberFormat("en-US").format(counts[filter])}
            </span>
          </span>
          <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}>
            <Icon className="h-5 w-5" />
          </span>
        </button>
      ))}
    </div>
  );
}
