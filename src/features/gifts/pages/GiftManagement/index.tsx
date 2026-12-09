import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FolderHeart,
  Gift as GiftIcon,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  useCreateGiftCategoryMutation,
  useDeleteGiftCategoryMutation,
  useGetGiftCategoriesQuery,
  useGetGiftCatalogueQuery,
  useUpdateGiftCategoryMutation,
} from "@/api/giftsApi";
import type { GiftCategory, GiftCategoryInput } from "@/api/giftsApi";
import { normalizeApiError } from "@/api/apiError";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROUTES } from "@/routes/routePaths";
import { useNavigate } from "react-router-dom";
import { getGiftAssetUrl } from "../../utils";
import { AppGiftPreview } from "../../components/AppGiftPreview";
import { CategoryFormDialog } from "../../components/CategoryFormDialog";
import { GiftCommissionSettings } from "../../components/GiftCommissionSettings";

type GiftManagementTab = "categories" | "preview";
type CategoryStatusFilter = "all" | "active" | "hidden";
const EMPTY_CATEGORIES: GiftCategory[] = [];

export function GiftManagementPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<GiftManagementTab>("categories");
  const [statusFilter, setStatusFilter] = useState<CategoryStatusFilter>("all");
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<GiftCategory | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<GiftCategory | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const categoriesQuery = useGetGiftCategoriesQuery();
  const catalogueQuery = useGetGiftCatalogueQuery(undefined, {
    skip: activeTab !== "preview",
  });
  const [createCategory, createState] = useCreateGiftCategoryMutation();
  const [updateCategory, updateState] = useUpdateGiftCategoryMutation();
  const [deleteCategory, deleteState] = useDeleteGiftCategoryMutation();

  const categories = categoriesQuery.currentData ?? EMPTY_CATEGORIES;
  const sortedCategories = useMemo(
    () =>
      [...categories]
        .filter((category) =>
          statusFilter === "all"
            ? true
            : category.isActive === (statusFilter === "active")
        )
        .sort(
          (left, right) =>
            left.sortOrder - right.sortOrder ||
            new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()
        ),
    [categories, statusFilter]
  );
  const activeCategoryCount = categories.filter(({ isActive }) => isActive).length;
  const configuredGiftCount = categories.reduce(
    (total, category) => total + category.giftCount,
    0
  );
  const saving = createState.isLoading || updateState.isLoading;

  const closeCategoryDialog = () => {
    if (saving) return;
    setIsCategoryDialogOpen(false);
    setCategoryToEdit(null);
  };

  const handleSaveCategory = async (input: GiftCategoryInput) => {
    try {
      if (categoryToEdit) {
        await updateCategory({ id: categoryToEdit._id, ...input }).unwrap();
        toast.success("Gift category updated.");
      } else {
        await createCategory(input).unwrap();
        toast.success("Gift category created.");
      }
      setIsCategoryDialogOpen(false);
      setCategoryToEdit(null);
    } catch (error) {
      toast.error(normalizeApiError(error).message);
      throw error;
    }
  };

  const handleToggleCategory = async (category: GiftCategory) => {
    setTogglingId(category._id);
    try {
      await updateCategory({ id: category._id, isActive: !category.isActive }).unwrap();
      toast.success(category.isActive ? "Category hidden from the app." : "Category is live in the app.");
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteCategory = async () => {
    if (!categoryToDelete) return;
    try {
      await deleteCategory(categoryToDelete._id).unwrap();
      toast.success("Gift category deleted.");
      setCategoryToDelete(null);
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };

  const refresh = () => {
    if (activeTab === "categories") void categoriesQuery.refetch();
    else void catalogueQuery.refetch();
  };

  const activeError =
    activeTab === "categories" ? categoriesQuery.error : catalogueQuery.error;
  const errorMessage = activeError ? normalizeApiError(activeError).message : undefined;
  const hasActiveData =
    activeTab === "categories"
      ? categoriesQuery.currentData !== undefined
      : catalogueQuery.currentData !== undefined;
  const isLoading =
    activeTab === "categories"
      ? categoriesQuery.isLoading && !categoriesQuery.currentData
      : catalogueQuery.isLoading && !catalogueQuery.currentData;

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-medium text-slate-500">
            Dashboard <span className="px-1 text-slate-700">/</span>{" "}
            <span className="text-slate-300">Broadcasting</span>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-white">Gift management</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6DF8FB]/20 bg-[#6DF8FB]/10 px-2.5 py-1 text-[10px] font-bold text-[#9dfbfc]">
              <GiftIcon className="h-3 w-3" />
              APP STORE
            </span>
          </div>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
            Organize gift categories, manage six slots per category, and preview the app catalogue.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={refresh}
            disabled={
              categoriesQuery.isFetching ||
              (activeTab === "preview" && catalogueQuery.isFetching)
            }
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#362168] bg-[#1F1142] px-3 text-xs font-semibold text-slate-300 hover:border-[#6DF8FB]/40 hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                (activeTab === "categories" ? categoriesQuery.isFetching : catalogueQuery.isFetching)
                  ? "animate-spin"
                  : ""
              }`}
            />
            Refresh
          </button>
          {activeTab === "categories" && (
            <button
              type="button"
              onClick={() => {
                setCategoryToEdit(null);
                setIsCategoryDialogOpen(true);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#6DF8FB] px-4 text-xs font-bold text-[#130538] shadow-[0_0_16px_rgba(109,248,251,0.18)] transition-colors hover:bg-[#8dfbfc]"
            >
              <Plus className="h-4 w-4" />
              New category
            </button>
          )}
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        <SummaryCard
          label="Categories"
          value={categories.length}
          icon={<FolderHeart className="h-4 w-4" />}
          detail="In the admin catalogue"
        />
        <SummaryCard
          label="Active categories"
          value={activeCategoryCount}
          icon={<CheckCircle2 className="h-4 w-4" />}
          detail="Shown when active gifts exist"
        />
        <SummaryCard
          label="Gifts configured"
          value={configuredGiftCount}
          icon={<GiftIcon className="h-4 w-4" />}
          detail="Maximum 6 gifts per category"
        />
      </section>

      <GiftCommissionSettings />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex w-fit rounded-xl border border-[#362168] bg-[#1F1142] p-1">
          <button
            type="button"
            aria-pressed={activeTab === "categories"}
            onClick={() => setActiveTab("categories")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === "categories" ? "bg-[#302052] text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Categories
          </button>
          <button
            type="button"
            aria-pressed={activeTab === "preview"}
            onClick={() => setActiveTab("preview")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === "preview" ? "bg-[#302052] text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            App preview
          </button>
        </div>
        {activeTab === "categories" && (
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-500">Show</span>
            <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as CategoryStatusFilter)}>
              <SelectTrigger className="h-9 w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="hidden">Hidden</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {errorMessage && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
          <span>{hasActiveData ? `Could not refresh gift data: ${errorMessage}` : `Could not load gift data: ${errorMessage}`}</span>
          <button type="button" onClick={refresh} className="font-semibold underline underline-offset-2">
            Retry
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="flex min-h-56 items-center justify-center rounded-2xl border border-[#362168] bg-[#1F1142]">
          <span className="inline-flex items-center gap-2 text-xs text-slate-400">
            <LoaderCircle className="h-4 w-4 animate-spin text-[#6DF8FB]" />
            Loading gift catalogue…
          </span>
        </div>
      ) : errorMessage && !hasActiveData ? null : activeTab === "categories" ? (
        <CategoryList
          categories={sortedCategories}
          onOpen={(category) => navigate(ROUTES.GIFT_CATEGORY_DETAILS(category._id))}
          onEdit={(category) => {
            setCategoryToEdit(category);
            setIsCategoryDialogOpen(true);
          }}
          onToggle={(category) => void handleToggleCategory(category)}
          onDelete={setCategoryToDelete}
          togglingId={togglingId}
        />
      ) : (
        <AppGiftPreview categories={catalogueQuery.currentData ?? []} />
      )}

      {isCategoryDialogOpen && (
        <CategoryFormDialog
          key={categoryToEdit?._id ?? "new-category"}
          isOpen
          category={categoryToEdit}
          isSaving={saving}
          onClose={closeCategoryDialog}
          onSubmit={handleSaveCategory}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(categoryToDelete)}
        onClose={() => setCategoryToDelete(null)}
        onConfirm={handleDeleteCategory}
        title="Delete category?"
        description={`Delete ${categoryToDelete?.name ?? "this category"} permanently? Categories with gifts cannot be deleted; move or delete the gifts first.`}
        confirmLabel="Delete category"
        isDestructive
        isLoading={deleteState.isLoading}
      />
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon,
  detail,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium text-slate-400">{label}</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-white">{value}</p>
          <p className="mt-1 text-[10px] text-slate-500">{detail}</p>
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-xl border border-[#362168] bg-[#130538] text-[#6DF8FB]">
          {icon}
        </span>
      </div>
    </div>
  );
}

function CategoryList({
  categories,
  onOpen,
  onEdit,
  onToggle,
  onDelete,
  togglingId,
}: {
  categories: GiftCategory[];
  onOpen: (category: GiftCategory) => void;
  onEdit: (category: GiftCategory) => void;
  onToggle: (category: GiftCategory) => void;
  onDelete: (category: GiftCategory) => void;
  togglingId: string | null;
}) {
  if (!categories.length) {
    return (
      <div className="rounded-2xl border border-[#362168] bg-[#1F1142] px-5 py-16 text-center">
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl border border-[#362168] bg-[#130538] text-slate-500">
          <FolderHeart className="h-5 w-5" />
        </span>
        <h2 className="mt-4 text-sm font-semibold text-white">No categories here</h2>
        <p className="mt-1 text-xs text-slate-500">Choose another filter or create your first category.</p>
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#362168] bg-[#130538]/70 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              <th className="px-5 py-4">Category</th>
              <th className="px-4 py-4">Order</th>
              <th className="px-4 py-4">Gift slots</th>
              <th className="px-4 py-4">App visibility</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/70">
            {categories.map((category) => {
              const iconUrl = getGiftAssetUrl(category.icon);
              const cannotDelete = category.giftCount > 0;
              return (
                <tr key={category._id} className="transition-colors hover:bg-white/[0.025]">
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => onOpen(category)}
                      className="group flex items-center gap-3 text-left"
                    >
                      <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#362168] bg-[#130538] text-slate-500">
                        {iconUrl ? <img src={iconUrl} alt="" className="h-full w-full object-cover" /> : <FolderHeart className="h-5 w-5" />}
                      </span>
                      <span>
                        <span className="block font-semibold text-white group-hover:text-[#9dfbfc]">{category.name}</span>
                        <span className="mt-1 block text-[10px] text-slate-500">
                          {category.isActive && category.giftCount > 0
                            ? "Visible when this category has active gifts"
                            : category.giftCount === 0
                              ? "Add gifts to make it visible in the app"
                              : "Hidden from the app"}
                        </span>
                      </span>
                    </button>
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-lg border border-[#362168] bg-[#130538]/70 px-2.5 py-1 font-mono text-[11px] text-slate-300">
                      {category.sortOrder}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <span className="w-8 tabular-nums text-slate-200">{category.giftCount}/6</span>
                      <span className="flex gap-0.5" aria-label={`${category.giftCount} of 6 gift slots filled`}>
                        {[1, 2, 3, 4, 5, 6].map((slot) => (
                          <span key={slot} className={`h-1.5 w-3 rounded-full ${slot <= category.giftCount ? "bg-[#6DF8FB]" : "bg-[#362168]"}`} />
                        ))}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={category.isActive}
                      aria-label={`${category.isActive ? "Hide" : "Show"} ${category.name} category`}
                      disabled={Boolean(togglingId)}
                      onClick={() => onToggle(category)}
                      className="inline-flex items-center gap-2 rounded-lg px-1 py-1 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${category.isActive ? "bg-emerald-500" : "bg-slate-600"}`}>
                        <span className={`h-4 w-4 rounded-full bg-white transition-transform duration-200 ${category.isActive ? "translate-x-4" : "translate-x-0"}`} />
                      </span>
                      <span className={`text-[11px] font-medium ${category.isActive ? "text-emerald-200" : "text-slate-400"}`}>
                        {togglingId === category._id ? "Saving…" : category.isActive ? "Active" : "Hidden"}
                      </span>
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpen(category)}
                        aria-label={`Open ${category.name}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#362168] bg-[#130538] px-2.5 text-[10px] font-semibold text-slate-300 hover:border-[#6DF8FB]/40 hover:text-white"
                      >
                        Open <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(category)}
                        aria-label={`Edit ${category.name}`}
                        className="grid h-9 w-9 place-items-center rounded-lg border border-[#362168] bg-[#130538] text-slate-300 hover:border-[#6DF8FB]/40 hover:text-[#6DF8FB]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={cannotDelete}
                        title={cannotDelete ? "Delete or move its gifts first" : "Delete category"}
                        onClick={() => onDelete(category)}
                        aria-label={`Delete ${category.name}`}
                        className="grid h-9 w-9 place-items-center rounded-lg border border-[#362168] bg-[#130538] text-rose-200 hover:border-rose-400/30 hover:bg-rose-400/[0.06] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default GiftManagementPage;
