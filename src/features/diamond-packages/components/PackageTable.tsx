import React, { useState } from "react";
import { Copy, Check, MoreVertical, Edit2, Eye, EyeOff, Gem } from "lucide-react";
import { toast } from "sonner";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  DiamondPackage,
  PackageColumnVisibility,
  discountLabel,
  formatBdt,
  getSalePriceBdt,
  hasDiscount,
  ratePerHundredDiamonds,
} from "../types/diamondPackage.types";

interface PackageTableProps {
  packages: DiamondPackage[];
  columnVisibility: PackageColumnVisibility;
  onEdit: (pkg: DiamondPackage) => void;
  onToggleStatus: (pkg: DiamondPackage) => void;
}

export const PackageTable: React.FC<PackageTableProps> = ({
  packages,
  columnVisibility,
  onEdit,
  onToggleStatus,
}) => {
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleColumns =
    Number(columnVisibility.package) +
    Number(columnVisibility.diamonds) +
    Number(columnVisibility.price) +
    Number(columnVisibility.discount) +
    Number(columnVisibility.order) +
    Number(columnVisibility.status) +
    1;

  const copyCode = (event: React.MouseEvent, pkg: DiamondPackage) => {
    event.stopPropagation();
    navigator.clipboard.writeText(pkg.code);
    setCopiedId(pkg.id);
    toast.success(`${pkg.code} copied.`);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="rounded-2xl border border-[#362168] bg-[#1F1142] overflow-hidden shadow-xl">
      <div className="overflow-x-auto min-h-[380px]">
        <table className="w-full text-left text-xs sm:text-sm border-collapse">
          <thead>
            <tr className="border-b border-[#362168] bg-[#2A1A50]/70 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              {columnVisibility.package && <th className="py-3.5 px-4">Package</th>}
              {columnVisibility.diamonds && <th className="py-3.5 px-4">Diamonds</th>}
              {columnVisibility.price && <th className="py-3.5 px-4">Price</th>}
              {columnVisibility.discount && <th className="py-3.5 px-4">Discount</th>}
              {columnVisibility.order && <th className="py-3.5 px-4">Order</th>}
              {columnVisibility.status && <th className="py-3.5 px-4">Status</th>}
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/60">
            {packages.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns} className="py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Gem className="w-10 h-10 text-slate-500" />
                    <p className="text-base font-bold text-slate-300">No packages found</p>
                    <p className="text-xs text-slate-400">
                      Adjust the filters, or add a package to the store.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              packages.map((pkg) => {
                const salePrice = getSalePriceBdt(pkg.priceBdt, pkg.discountType, pkg.discountValue);
                const discounted = hasDiscount(pkg);
                return (
                  <tr
                    key={pkg.id}
                    onClick={() => onEdit(pkg)}
                    className="hover:bg-[#2A1A50]/40 transition-colors cursor-pointer group"
                  >
                    {columnVisibility.package && (
                      <td className="py-4 px-4">
                        <div className="font-bold text-white group-hover:text-[#6DF8FB] transition-colors">
                          {pkg.name}
                        </div>
                        <button
                          type="button"
                          onClick={(event) => copyCode(event, pkg)}
                          className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded bg-[#130538] border border-[#362168] text-[10px] font-mono text-[#A78BFA] hover:text-white hover:border-[#6DF8FB] transition-all cursor-pointer"
                        >
                          {pkg.code}
                          {copiedId === pkg.id ? (
                            <Check className="w-2.5 h-2.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-2.5 h-2.5 text-slate-400" />
                          )}
                        </button>
                      </td>
                    )}

                    {columnVisibility.diamonds && (
                      <td className="py-4 px-4">
                        <DiamondAmount amount={pkg.diamonds} size="sm" showExact />
                        <div className="mt-1 text-[11px] text-slate-400">
                          {ratePerHundredDiamonds(salePrice, pkg.diamonds)}
                        </div>
                      </td>
                    )}

                    {columnVisibility.price && (
                      <td className="py-4 px-4">
                        <div className="font-bold text-white">{formatBdt(salePrice)}</div>
                        {discounted ? (
                          <div className="mt-0.5 text-[11px] text-slate-500 line-through">
                            {formatBdt(pkg.priceBdt)}
                          </div>
                        ) : (
                          <div className="mt-0.5 text-[11px] text-slate-500">List price</div>
                        )}
                      </td>
                    )}

                    {columnVisibility.discount && (
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                            discounted
                              ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                              : "bg-slate-500/10 text-slate-400 border-slate-500/20"
                          }`}
                        >
                          {discountLabel(pkg)}
                        </span>
                      </td>
                    )}

                    {columnVisibility.order && (
                      <td className="py-4 px-4 text-slate-300 font-semibold">{pkg.displayOrder}</td>
                    )}

                    {columnVisibility.status && (
                      <td className="py-4 px-4">
                        <StatusBadge status={pkg.status} />
                      </td>
                    )}

                    <td className="py-4 px-4 text-right relative" onClick={(event) => event.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setActiveMenuId((current) => (current === pkg.id ? null : pkg.id))}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#2A1A50] transition-colors cursor-pointer"
                        aria-label={`Actions for ${pkg.name}`}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {activeMenuId === pkg.id && (
                        <>
                          <div className="fixed inset-0 z-20" onClick={() => setActiveMenuId(null)} />
                          <div className="absolute right-6 z-30 w-44 rounded-xl bg-[#130538] border border-[#362168] shadow-2xl p-1.5 text-left space-y-1 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                onEdit(pkg);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-[#6DF8FB]" />
                              Edit package
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                onToggleStatus(pkg);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                            >
                              {pkg.status === "active" ? (
                                <EyeOff className="w-3.5 h-3.5 text-rose-300" />
                              ) : (
                                <Eye className="w-3.5 h-3.5 text-emerald-300" />
                              )}
                              {pkg.status === "active" ? "Hide from store" : "Show in store"}
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
