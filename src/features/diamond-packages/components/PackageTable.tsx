import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Ban, Clock3, Eye, EyeOff, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import type { CoinPackage } from "../types/diamondPackage.types";
import { formatCoinPackagePrice } from "../types/diamondPackage.types";

interface PackageTableProps {
  packages: CoinPackage[];
  onEdit: (pkg: CoinPackage) => void;
  onToggleStatus: (pkg: CoinPackage) => void;
  onDelete: (pkg: CoinPackage) => void;
  togglingId?: string | null;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
}

export function PackageTable({
  packages,
  onEdit,
  onToggleStatus,
  onDelete,
  togglingId,
}: PackageTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[790px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#362168] bg-[#130538]/70 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              <th className="px-5 py-4">Diamond package</th>
              <th className="px-4 py-4 text-right">Amount due</th>
              <th className="px-4 py-4">Discount</th>
              <th className="px-4 py-4">Store status</th>
              <th className="px-4 py-4">Created</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/70">
            {packages.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-16 text-center">
                  <span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-2xl border border-[#362168] bg-[#130538] text-slate-500">
                    <Ban className="h-5 w-5" />
                  </span>
                  <p className="text-sm font-semibold text-slate-200">No packages found</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Try another store status or create a package.
                  </p>
                </td>
              </tr>
            ) : (
              packages.map((pkg) => (
                <tr key={pkg._id} className="transition-colors hover:bg-white/[0.025]">
                  <td className="px-5 py-4">
                    <p className="text-sm font-bold tabular-nums text-white">
                      {new Intl.NumberFormat("en-US").format(pkg.quantity)} diamonds
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-slate-500">
                      ID · {pkg._id.slice(-8)}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <p className="font-semibold tabular-nums text-white">
                      {formatCoinPackagePrice(
                        pkg.price * (1 - (pkg.disCountPercentage ?? 0) / 100)
                      )}
                    </p>
                    {(pkg.disCountPercentage ?? 0) > 0 && (
                      <p className="mt-1 text-[10px] tabular-nums text-slate-500 line-through">
                        {formatCoinPackagePrice(pkg.price)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    {pkg.disCountPercentage != null && pkg.disCountPercentage > 0 ? (
                      <span className="inline-flex rounded-full border border-amber-400/20 bg-amber-400/10 px-2.5 py-1 text-[10px] font-semibold text-amber-200">
                        {pkg.disCountPercentage}% off
                      </span>
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={pkg.isActive}
                      aria-label={`${pkg.isActive ? "Hide" : "Show"} ${pkg.quantity} diamond package`}
                      disabled={Boolean(togglingId)}
                      onClick={() => onToggleStatus(pkg)}
                      className="inline-flex items-center gap-2 rounded-lg px-1 py-1 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span
                        className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                          pkg.isActive ? "bg-emerald-500" : "bg-slate-600"
                        }`}
                      >
                        <span
                          className={`h-4 w-4 rounded-full bg-white transition-transform duration-200 ease-in-out ${
                            pkg.isActive ? "translate-x-4" : "translate-x-0"
                          }`}
                        />
                      </span>
                      <span className={`text-[11px] font-medium ${pkg.isActive ? "text-emerald-200" : "text-slate-400"}`}>
                        {togglingId === pkg._id ? (
                          <Clock3 className="h-3.5 w-3.5 animate-pulse" />
                        ) : pkg.isActive ? (
                          "Active"
                        ) : (
                          "Hidden"
                        )}
                      </span>
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-slate-400">
                    {formatDate(pkg.createdAt)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <DropdownMenu.Root>
                      <DropdownMenu.Trigger asChild>
                        <button
                          type="button"
                          aria-label={`Actions for ${pkg.quantity} diamond package`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#362168] bg-[#130538] text-slate-300 transition-colors hover:border-[#6DF8FB]/40 hover:text-[#6DF8FB]"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </DropdownMenu.Trigger>
                      <DropdownMenu.Portal>
                        <DropdownMenu.Content
                          align="end"
                          sideOffset={6}
                          className="z-50 min-w-[170px] rounded-xl border border-[#362168] bg-[#1F1142] p-1.5 shadow-2xl"
                        >
                          <DropdownMenu.Item
                            onSelect={() => onEdit(pkg)}
                            className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-300 outline-none hover:bg-[#2A1A50] hover:text-white focus:bg-[#2A1A50]"
                          >
                            <Pencil className="h-3.5 w-3.5 text-[#6DF8FB]" />
                            Edit package
                          </DropdownMenu.Item>
                          <DropdownMenu.Item
                            onSelect={() => onToggleStatus(pkg)}
                            className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-300 outline-none hover:bg-[#2A1A50] hover:text-white focus:bg-[#2A1A50]"
                          >
                            {pkg.isActive ? (
                              <EyeOff className="h-3.5 w-3.5 text-amber-200" />
                            ) : (
                              <Eye className="h-3.5 w-3.5 text-emerald-200" />
                            )}
                            {pkg.isActive ? "Hide from store" : "Show in store"}
                          </DropdownMenu.Item>
                          <DropdownMenu.Separator className="my-1 h-px bg-[#362168]" />
                          <DropdownMenu.Item
                            onSelect={() => onDelete(pkg)}
                            className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-200 outline-none hover:bg-rose-400/10 focus:bg-rose-400/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete package
                          </DropdownMenu.Item>
                        </DropdownMenu.Content>
                      </DropdownMenu.Portal>
                    </DropdownMenu.Root>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
