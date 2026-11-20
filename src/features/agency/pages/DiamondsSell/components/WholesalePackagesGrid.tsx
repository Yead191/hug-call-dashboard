import React from "react";
import { Coins, ShoppingCart, Tag } from "lucide-react";
import {
  getDiamondPackages,
  getSalePriceBdt,
  getSavingsBdt,
  hasDiscount,
  discountLabel,
  ratePerHundredDiamonds,
  formatBdt,
} from "@/features/diamond-packages";

interface WholesalePackagesGridProps {
  onSelectPackage: (packageId: string) => void;
}

export const WholesalePackagesGrid: React.FC<WholesalePackagesGridProps> = ({
  onSelectPackage,
}) => {
  const activePackages = getDiamondPackages().filter((p) => p.status === "active");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Coins className="w-4 h-4 text-[#6DF8FB]" />
            <span>Official Admin Wholesale Package Store</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Purchase directly from Platform Treasury at volume tier discounts
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {activePackages.map((pkg) => {
          const salePrice = getSalePriceBdt(
            pkg.priceBdt,
            pkg.discountType,
            pkg.discountValue
          );
          const savings = getSavingsBdt(
            pkg.priceBdt,
            pkg.discountType,
            pkg.discountValue
          );

          return (
            <div
              key={pkg.id}
              className="rounded-2xl bg-[#1F1142] border border-[#362168] hover:border-[#6DF8FB]/50 transition-all p-5 shadow-xl flex flex-col justify-between group relative overflow-hidden"
            >
              {hasDiscount(pkg) && (
                <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold flex items-center gap-1">
                  <Tag className="w-2.5 h-2.5" />
                  <span>{discountLabel(pkg)}</span>
                </div>
              )}

              <div>
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
                  {pkg.code}
                </span>
                <h4 className="text-base font-bold text-white group-hover:text-[#6DF8FB] transition-colors mt-0.5">
                  {pkg.name}
                </h4>

                {/* Diamonds */}
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-2xl lg:text-3xl font-black text-white">
                    {pkg.diamonds.toLocaleString()}
                  </span>
                  <span className="text-xs font-bold text-[#6DF8FB]">💎</span>
                </div>

                <div className="mt-1 text-[11px] text-slate-400">
                  Unit Cost:{" "}
                  <strong className="text-slate-200">
                    {ratePerHundredDiamonds(salePrice, pkg.diamonds)}
                  </strong>
                </div>
              </div>

              {/* Price & Action */}
              <div className="mt-6 pt-4 border-t border-[#362168] flex items-center justify-between">
                <div>
                  <div className="text-lg font-black text-white">
                    {formatBdt(salePrice)}
                  </div>
                  {savings > 0 && (
                    <div className="text-[10px] text-slate-500 line-through">
                      {formatBdt(pkg.priceBdt)}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => onSelectPackage(pkg.id)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6DF8FB] hover:bg-[#56dbe0] text-[#130538] text-xs font-bold shadow-md shadow-[#6DF8FB]/15 transition-all cursor-pointer"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Order Now</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
