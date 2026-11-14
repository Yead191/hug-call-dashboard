import React from "react";
import { Gem, Sparkles, Check } from "lucide-react";
import { useGetDiamondPackagesQuery } from "../../api/diamondPackagesApi";
import { PageHeader } from "@/components/common/PageHeader";
import { formatMinorCurrency, formatDiamonds } from "@/lib/formatters";

export const DiamondPackageListPage: React.FC = () => {
  const { data: response } = useGetDiamondPackagesQuery();
  const packages = response?.data || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Diamond Packages & Economy"
        description="Configure in-app diamond denominations, pricing tiers, promotional bonuses, and store badges."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl flex flex-col justify-between hover:border-[#6DF8FB]/50 transition-all group relative overflow-hidden"
          >
            {pkg.badge && (
              <div className="absolute top-4 right-4">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#6DF8FB]/20 text-[#6DF8FB] border border-[#6DF8FB]/40 uppercase tracking-wider">
                  {pkg.badge}
                </span>
              </div>
            )}

            <div>
              <div className="p-3 rounded-xl bg-[#2A1A50] text-[#6DF8FB] border border-[#362168] w-fit mb-4">
                <Gem className="w-6 h-6" />
              </div>

              <h3 className="text-lg font-bold text-white tracking-tight">
                {pkg.name}
              </h3>

              <div className="mt-4 space-y-1">
                <div className="text-2xl font-black text-white tracking-tight">
                  {formatDiamonds(pkg.diamonds)}
                </div>
                {pkg.bonusDiamonds > 0 && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <Sparkles className="w-3.5 h-3.5" />
                    +{formatDiamonds(pkg.bonusDiamonds)} bonus
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-[#362168]">
              <div className="flex items-baseline justify-between mb-4">
                <span className="text-xs text-slate-400">Retail Price:</span>
                <span className="text-xl font-extrabold text-[#6DF8FB]">
                  {formatMinorCurrency(pkg.priceMinor, pkg.currency)}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Check className="w-4 h-4 text-[#6DF8FB]" />
                <span>Instant User Wallet Credit</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DiamondPackageListPage;
