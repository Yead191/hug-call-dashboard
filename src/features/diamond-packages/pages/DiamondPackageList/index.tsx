import { useState } from "react";
import { Gem, LoaderCircle, Plus, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import {
  useCreateCoinPackageMutation,
  useDeleteCoinPackageMutation,
  useGetCoinPackagesQuery,
  useUpdateCoinPackageMutation,
} from "@/api/diamondPackagesApi";
import { normalizeApiError } from "@/api/apiError";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CoinPackage,
  CoinPackageInput,
  CoinPackageStatusFilter,
} from "../../types/diamondPackage.types";
import {
  PackageCreateEditModal,
  PackageDeleteDialog,
  PackageStatsCards,
  PackageTable,
} from "../../components";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

export const DiamondPackageListPage = () => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState("-createdAt");
  const [statusFilter, setStatusFilter] = useState<CoinPackageStatusFilter>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [packageToEdit, setPackageToEdit] = useState<CoinPackage | null>(null);
  const [packageToDelete, setPackageToDelete] = useState<CoinPackage | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const packagesQuery = useGetCoinPackagesQuery({
    page,
    limit: pageSize,
    sort,
    ...(statusFilter === "all" ? {} : { isActive: statusFilter === "active" }),
  });
  const activeCountQuery = useGetCoinPackagesQuery({
    page: 1,
    limit: 1,
    sort: "-createdAt",
    isActive: true,
  });
  const hiddenCountQuery = useGetCoinPackagesQuery({
    page: 1,
    limit: 1,
    sort: "-createdAt",
    isActive: false,
  });
  const [createPackage, createState] = useCreateCoinPackageMutation();
  const [updatePackage, updateState] = useUpdateCoinPackageMutation();
  const [deletePackage, deleteState] = useDeleteCoinPackageMutation();
  const packages = packagesQuery.currentData;
  const activeCount = activeCountQuery.currentData?.pagination.total ?? 0;
  const hiddenCount = hiddenCountQuery.currentData?.pagination.total ?? 0;
  const totalCount = activeCount + hiddenCount;
  const countsLoading =
    (activeCountQuery.isFetching && !activeCountQuery.currentData) ||
    (hiddenCountQuery.isFetching && !hiddenCountQuery.currentData);
  const busy = createState.isLoading || updateState.isLoading || deleteState.isLoading;

  const handleSave = async (input: CoinPackageInput) => {
    try {
      if (packageToEdit) {
        await updatePackage({ id: packageToEdit._id, ...input }).unwrap();
        toast.success("Diamond package updated.");
      } else {
        await createPackage(input).unwrap();
        toast.success("Diamond package created.");
      }
      setPackageToEdit(null);
      setIsCreateOpen(false);
      setPage(1);
    } catch (error) {
      toast.error(normalizeApiError(error).message);
      throw error;
    }
  };

  const handleToggleStatus = async (pkg: CoinPackage) => {
    setTogglingId(pkg._id);
    try {
      await updatePackage({ id: pkg._id, isActive: !pkg.isActive }).unwrap();
      toast.success(
        pkg.isActive ? "Package hidden from the app store." : "Package is live in the app store."
      );
      setPage(1);
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!packageToDelete) return;
    try {
      await deletePackage(packageToDelete._id).unwrap();
      toast.success("Package permanently deleted.");
      setPackageToDelete(null);
      setPage(1);
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };

  const handleHideInstead = async () => {
    if (!packageToDelete) return;
    try {
      await updatePackage({ id: packageToDelete._id, isActive: false }).unwrap();
      toast.success("Package hidden from the app store.");
      setPackageToDelete(null);
      setPage(1);
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };

  const refresh = () => {
    void packagesQuery.refetch();
    void activeCountQuery.refetch();
    void hiddenCountQuery.refetch();
  };

  const pageCount = Math.max(1, packages?.pagination.totalPage ?? 1);
  const pageError = packagesQuery.error
    ? normalizeApiError(packagesQuery.error).message
    : undefined;

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-medium text-slate-500">
            Dashboard <span className="px-1 text-slate-700">/</span>{" "}
            <span className="text-slate-300">Finance</span>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-white">Diamond Packages</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6DF8FB]/20 bg-[#6DF8FB]/10 px-2.5 py-1 text-[10px] font-bold text-[#9dfbfc]">
              <Gem className="h-3 w-3" />
              BDT STORE
            </span>
          </div>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
            Manage the diamond quantity, package price, discount and in-app visibility.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={refresh}
            disabled={packagesQuery.isFetching || activeCountQuery.isFetching || hiddenCountQuery.isFetching}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#362168] bg-[#1F1142] px-3 text-xs font-semibold text-slate-300 hover:border-[#6DF8FB]/40 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${packagesQuery.isFetching ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#6DF8FB] px-4 text-xs font-bold text-[#130538] shadow-[0_0_16px_rgba(109,248,251,0.18)] transition-colors hover:bg-[#8dfbfc]"
          >
            <Plus className="h-4 w-4" />
            New package
          </button>
        </div>
      </header>

      <PackageStatsCards
        total={totalCount}
        active={activeCount}
        hidden={hiddenCount}
        isLoading={countsLoading}
        hasError={activeCountQuery.isError || hiddenCountQuery.isError}
        selectedFilter={statusFilter}
        onSelectFilter={(filter) => {
          setStatusFilter(filter);
          setPage(1);
        }}
      />

      <section className="flex flex-col gap-3 rounded-2xl border border-[#362168] bg-[#1F1142] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white">Store catalog</h2>
          <p className="mt-1 text-[11px] text-slate-500">
            {packages?.pagination.total != null
              ? `${new Intl.NumberFormat("en-US").format(packages.pagination.total)} packages · `
              : ""}
            Prices are shown in Bangladeshi taka.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-500">Sort</span>
          <Select
            value={sort}
            onValueChange={(value) => {
              setSort(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-[190px] border-[#362168] bg-[#130538] text-xs text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="-createdAt">Newest first</SelectItem>
              <SelectItem value="price">Price: low to high</SelectItem>
              <SelectItem value="-price">Price: high to low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </section>

      {pageError && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
          <span>{packages ? `Could not refresh packages: ${pageError}` : `Could not load packages: ${pageError}`}</span>
          <button type="button" onClick={() => void packagesQuery.refetch()} className="font-semibold underline underline-offset-2">
            Retry
          </button>
        </div>
      )}

      {activeCountQuery.isError || hiddenCountQuery.isError ? (
        <p role="status" className="text-[11px] text-amber-200">
          Status totals are temporarily unavailable; the package list remains usable.
        </p>
      ) : null}

      {packagesQuery.isLoading && !packages ? (
        <div className="flex min-h-56 items-center justify-center rounded-2xl border border-[#362168] bg-[#1F1142]">
          <span className="inline-flex items-center gap-2 text-xs text-slate-400">
            <LoaderCircle className="h-4 w-4 animate-spin text-[#6DF8FB]" />
            Loading diamond packages…
          </span>
        </div>
      ) : packages ? (
        <>
          <PackageTable
            packages={packages.data}
            onEdit={setPackageToEdit}
            onToggleStatus={(pkg) => void handleToggleStatus(pkg)}
            onDelete={setPackageToDelete}
            togglingId={togglingId}
          />
          <DataTablePagination
            meta={{
              page: packages.pagination.page,
              limit: packages.pagination.limit,
              total: packages.pagination.total,
              totalPages: pageCount,
            }}
            onPageChange={setPage}
            onLimitChange={(limit) => {
              if (!PAGE_SIZE_OPTIONS.includes(limit)) return;
              setPageSize(limit);
              setPage(1);
            }}
            disabled={packagesQuery.isFetching || busy}
          />
        </>
      ) : null}

      <PackageCreateEditModal
        isOpen={isCreateOpen || Boolean(packageToEdit)}
        onClose={() => {
          if (busy) return;
          setIsCreateOpen(false);
          setPackageToEdit(null);
        }}
        packageToEdit={packageToEdit}
        onSubmit={handleSave}
      />

      <PackageDeleteDialog
        packageToDelete={packageToDelete}
        isLoading={deleteState.isLoading || updateState.isLoading}
        onClose={() => setPackageToDelete(null)}
        onDelete={handleDelete}
        onHide={handleHideInstead}
      />
    </div>
  );
};

export default DiamondPackageListPage;
