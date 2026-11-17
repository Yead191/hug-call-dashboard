import React from "react";
import { Gem, CheckCircle2, Percent, EyeOff, TrendingUp } from "lucide-react";
import { DiamondPackage, PackageListTab, hasDiscount } from "../types/diamondPackage.types";

interface PackageStatsCardsProps {
  packages: DiamondPackage[];
  selectedTab: PackageListTab;
  onSelectTab: (tab: PackageListTab) => void;
}

export const PackageStatsCards: React.FC<PackageStatsCardsProps> = ({
  packages,
  selectedTab,
  onSelectTab,
}) => {
  const activeCount = packages.filter((pkg) => pkg.status === "active").length;
  const discountedCount = packages.filter((pkg) => hasDiscount(pkg)).length;
  const inactiveCount = packages.filter((pkg) => pkg.status === "inactive").length;
  const diamondsSold = packages.reduce((total, pkg) => total + pkg.diamondsSold, 0);

  const stats: Array<{
    tab: PackageListTab;
    label: string;
    value: number;
    subtext: string;
    icon: React.ElementType;
    iconColor: string;
    iconBg: string;
  }> = [
    {
      tab: "ALL",
      label: "Catalog",
      value: packages.length,
      subtext: "Packages in the store setup",
      icon: Gem,
      iconColor: "text-[#6DF8FB]",
      iconBg: "bg-[#6DF8FB]/10 border-[#6DF8FB]/30",
    },
    {
      tab: "ACTIVE",
      label: "Live in store",
      value: activeCount,
      subtext: "Visible to users right now",
      icon: CheckCircle2,
      iconColor: "text-emerald-400",
      iconBg: "bg-emerald-600/20 border-emerald-500/30",
    },
    {
      tab: "DISCOUNTED",
      label: "On discount",
      value: discountedCount,
      subtext: "Selling below list price",
      icon: Percent,
      iconColor: "text-amber-300",
      iconBg: "bg-amber-600/20 border-amber-500/30",
    },
    {
      tab: "INACTIVE",
      label: "Hidden",
      value: inactiveCount,
      subtext: "Kept off the app store",
      icon: EyeOff,
      iconColor: "text-slate-300",
      iconBg: "bg-slate-500/15 border-slate-500/30",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 shadow-lg flex items-center justify-between">
        <div className="space-y-1 min-w-0">
          <span className="block text-xs font-medium text-slate-400">Diamonds sold</span>
          <div className="flex items-center gap-1.5 text-xl font-bold text-white tracking-tight leading-none">
            <img src="/images/diamond.png" alt="" className="w-4 h-4 object-contain shrink-0" />
            <span>{diamondsSold.toLocaleString("en-US")}</span>
          </div>
          <p className="text-[11px] text-slate-400">Lifetime pack sales</p>
        </div>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center border shrink-0 bg-indigo-600/20 border-indigo-500/30 text-indigo-300">
          <TrendingUp className="w-6 h-6" />
        </div>
      </div>

      {stats.map((stat) => {
        const Icon = stat.icon;
        const selected = selectedTab === stat.tab;
        return (
          <button
            key={stat.label}
            type="button"
            onClick={() => onSelectTab(stat.tab)}
            className={`rounded-2xl bg-[#1F1142] border p-5 shadow-lg flex items-center justify-between text-left transition-all cursor-pointer ${
              selected
                ? "border-[#6DF8FB] ring-1 ring-[#6DF8FB]/30"
                : "border-[#362168] hover:border-[#6DF8FB]/40"
            }`}
          >
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-400">{stat.label}</span>
              <div className="text-2xl font-bold text-white tracking-tight">{stat.value}</div>
              <p className="text-[11px] text-slate-400">{stat.subtext}</p>
            </div>
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center border shrink-0 ${stat.iconBg} ${stat.iconColor}`}
            >
              <Icon className="w-6 h-6" />
            </div>
          </button>
        );
      })}
    </div>
  );
};
