import React, { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Gem, Plus, Download } from "lucide-react";
import { toast } from "sonner";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import {
  createDiamondPackage,
  getDiamondPackages,
  setDiamondPackageStatus,
  updateDiamondPackage,
} from "../../mock/mockDiamondPackages";
import {
  DiamondPackage,
  PackageColumnVisibility,
  PackageFilterState,
  PackageFormData,
  PackageListTab,
  PackageSort,
  discountLabel,
  formatBdt,
  getSalePriceBdt,
  getSavingsBdt,
  hasDiscount,
} from "../../types/diamondPackage.types";
import {
  PackageCreateEditModal,
  PackageFilterBar,
  PackageStatsCards,
  PackageTable,
} from "../../components";

const TABS: PackageListTab[] = ["ALL", "ACTIVE", "INACTIVE", "DISCOUNTED"];
const SORTS: PackageSort[] = ["store_order", "diamonds", "price", "discount"];

function isTab(value: string | null): value is PackageListTab {
  return TABS.includes(value as PackageListTab);
}

function isSort(value: string | null): value is PackageSort {
  return SORTS.includes(value as PackageSort);
}

export const DiamondPackageListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [packages, setPackages] = useState<DiamondPackage[]>(() => getDiamondPackages());
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [packageToEdit, setPackageToEdit] = useState<DiamondPackage | null>(null);
  const [packageToToggle, setPackageToToggle] = useState<DiamondPackage | null>(null);
  const [columnVisibility, setColumnVisibility] = useState<PackageColumnVisibility>({
    package: true,
    diamonds: true,
    price: true,
    discount: true,
    order: true,
    status: true,
  });

  const filters: PackageFilterState = useMemo(() => {
    const pageSize = Number(searchParams.get("pageSize")) || 10;
    return {
      search: searchParams.get("search") || "",
      tab: isTab(searchParams.get("tab")) ? (searchParams.get("tab") as PackageListTab) : "ALL",
      sortBy: isSort(searchParams.get("sortBy"))
        ? (searchParams.get("sortBy") as PackageSort)
        : "store_order",
      page: Number(searchParams.get("page")) || 1,
      pageSize: [10, 20, 50, 100].includes(pageSize) ? pageSize : 10,
    };
  }, [searchParams]);

  const updateFilters = useCallback(
    (patch: Partial<PackageFilterState>) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(patch).forEach(([key, value]) => {
          if (
            value === undefined ||
            value === "" ||
            value === "ALL" ||
            (key === "sortBy" && value === "store_order") ||
            (key === "page" && Number(value) <= 1) ||
            (key === "pageSize" && Number(value) === 10)
          ) {
            next.delete(key);
          } else {
            next.set(key, String(value));
          }
        });
        return next;
      });
    },
    [setSearchParams]
  );

  const tabCounts = useMemo(
    () => ({
      ALL: packages.length,
      ACTIVE: packages.filter((pkg) => pkg.status === "active").length,
      INACTIVE: packages.filter((pkg) => pkg.status === "inactive").length,
      DISCOUNTED: packages.filter((pkg) => hasDiscount(pkg)).length,
    }),
    [packages]
  );

  const filteredPackages = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return packages
      .filter((pkg) => {
        if (filters.tab === "ACTIVE" && pkg.status !== "active") return false;
        if (filters.tab === "INACTIVE" && pkg.status !== "inactive") return false;
        if (filters.tab === "DISCOUNTED" && !hasDiscount(pkg)) return false;
        if (!query) return true;
        return pkg.name.toLowerCase().includes(query) || pkg.code.toLowerCase().includes(query);
      })
      .sort((a, b) => {
        if (filters.sortBy === "diamonds") return b.diamonds - a.diamonds;
        if (filters.sortBy === "price") {
          return (
            getSalePriceBdt(b.priceBdt, b.discountType, b.discountValue) -
            getSalePriceBdt(a.priceBdt, a.discountType, a.discountValue)
          );
        }
        if (filters.sortBy === "discount") {
          return (
            getSavingsBdt(b.priceBdt, b.discountType, b.discountValue) -
            getSavingsBdt(a.priceBdt, a.discountType, a.discountValue)
          );
        }
        return a.displayOrder - b.displayOrder;
      });
  }, [packages, filters]);

  const pageCount = Math.max(1, Math.ceil(filteredPackages.length / filters.pageSize));
  const currentPage = Math.min(filters.page, pageCount);
  const pageItems = filteredPackages.slice(
    (currentPage - 1) * filters.pageSize,
    currentPage * filters.pageSize
  );

  const handleSave = (form: PackageFormData, isEdit: boolean) => {
    if (isEdit && packageToEdit) {
      const updated = updateDiamondPackage(packageToEdit.id, form);
      setPackages(getDiamondPackages());
      setPackageToEdit(null);
      toast.success(`${updated.name} updated. Sale price ${formatBdt(getSalePriceBdt(updated.priceBdt, updated.discountType, updated.discountValue))}.`);
      return;
    }
    const created = createDiamondPackage(form);
    setPackages(getDiamondPackages());
    setIsCreateOpen(false);
    toast.success(`${created.name} added as ${created.code}.`);
  };

  const handleToggleStatus = () => {
    if (!packageToToggle) return;
    const nextStatus = packageToToggle.status === "active" ? "inactive" : "active";
    const updated = setDiamondPackageStatus(packageToToggle.id, nextStatus);
    setPackages(getDiamondPackages());
    setPackageToToggle(null);
    toast.success(
      nextStatus === "active"
        ? `${updated.name} is live in the store.`
        : `${updated.name} is hidden from the store.`
    );
  };

  const handleExportCsv = () => {
    const header = "Code,Name,Diamonds,List Price BDT,Discount,Sale Price BDT,Order,Status";
    const rows = filteredPackages.map((pkg) => {
      const sale = getSalePriceBdt(pkg.priceBdt, pkg.discountType, pkg.discountValue);
      return [
        pkg.code,
        `"${pkg.name}"`,
        pkg.diamonds,
        pkg.priceBdt,
        `"${discountLabel(pkg)}"`,
        sale,
        pkg.displayOrder,
        pkg.status,
      ].join(",");
    });
    const link = document.createElement("a");
    link.href = `data:text/csv;charset=utf-8,${encodeURI([header, ...rows].join("\n"))}`;
    link.download = `hugcall_diamond_packages_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Package catalog exported.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Diamond Packages
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#6DF8FB]/10 text-[#6DF8FB] border border-[#6DF8FB]/30 inline-flex items-center gap-1">
              <Gem className="w-3 h-3" />
              BDT
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Set the packs users buy in the app, their taka price, and any live discount.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-slate-300 hover:text-white bg-[#1F1142] hover:bg-[#2A1A50] border border-[#362168] rounded-full transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs sm:text-sm font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full shadow-[0_0_15px_rgba(109,248,251,0.3)] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New package
          </button>
        </div>
      </div>

      <PackageStatsCards
        packages={packages}
        selectedTab={filters.tab}
        onSelectTab={(tab) => updateFilters({ tab, page: 1 })}
      />

      <PackageFilterBar
        filters={filters}
        onChange={updateFilters}
        onReset={() =>
          updateFilters({
            search: "",
            tab: "ALL",
            sortBy: "store_order",
            page: 1,
            pageSize: 10,
          })
        }
        onExportCsv={handleExportCsv}
        tabCounts={tabCounts}
        columnVisibility={columnVisibility}
        onToggleColumn={(column) =>
          setColumnVisibility((current) => ({ ...current, [column]: !current[column] }))
        }
        totalResults={filteredPackages.length}
      />

      <PackageTable
        packages={pageItems}
        columnVisibility={columnVisibility}
        onEdit={setPackageToEdit}
        onToggleStatus={setPackageToToggle}
      />

      <DataTablePagination
        meta={{
          page: currentPage,
          limit: filters.pageSize,
          total: filteredPackages.length,
          totalPages: pageCount,
        }}
        onPageChange={(page) => updateFilters({ page })}
        onLimitChange={(pageSize) => updateFilters({ pageSize, page: 1 })}
      />

      <PackageCreateEditModal
        isOpen={isCreateOpen || Boolean(packageToEdit)}
        onClose={() => {
          setIsCreateOpen(false);
          setPackageToEdit(null);
        }}
        packageToEdit={packageToEdit}
        existingPackages={packages}
        onSubmit={handleSave}
      />

      <ConfirmDialog
        isOpen={Boolean(packageToToggle)}
        onClose={() => setPackageToToggle(null)}
        onConfirm={handleToggleStatus}
        isDestructive={packageToToggle?.status === "active"}
        title={
          packageToToggle?.status === "active"
            ? `Hide ${packageToToggle.name}?`
            : `Show ${packageToToggle?.name ?? "package"}?`
        }
        description={
          packageToToggle?.status === "active"
            ? "Users will stop seeing this pack in the app store. The catalog record stays here."
            : `Users will see ${packageToToggle?.name ?? "this pack"} at ${
                packageToToggle
                  ? formatBdt(
                      getSalePriceBdt(
                        packageToToggle.priceBdt,
                        packageToToggle.discountType,
                        packageToToggle.discountValue
                      )
                    )
                  : "the current sale price"
              }.`
        }
        confirmLabel={packageToToggle?.status === "active" ? "Hide package" : "Show in store"}
      />
    </div>
  );
};

export default DiamondPackageListPage;
