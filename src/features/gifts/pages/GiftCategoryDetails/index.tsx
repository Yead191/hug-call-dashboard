import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Gem,
  Eye,
  EyeOff,
  Gift as GiftIcon,
  LoaderCircle,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  useDeleteGiftMutation,
  useCreateGiftMutation,
  useGetGiftCategoriesQuery,
  useGetGiftsQuery,
  useUpdateGiftMutation,
} from "@/api/giftsApi";
import type { Gift, GiftInput } from "@/api/giftsApi";
import { normalizeApiError } from "@/api/apiError";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { ROUTES } from "@/routes/routePaths";
import { formatGiftPrice, getGiftAssetUrl } from "../../utils";
import { GiftFormDialog } from "../../components/GiftFormDialog";

export function GiftCategoryDetailsPage() {
  const { id = "" } = useParams();
  const [isGiftDialogOpen, setIsGiftDialogOpen] = useState(false);
  const [giftToEdit, setGiftToEdit] = useState<Gift | null>(null);
  const [createSlot, setCreateSlot] = useState<number>();
  const [giftToDelete, setGiftToDelete] = useState<Gift | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const categoriesQuery = useGetGiftCategoriesQuery();
  const giftsQuery = useGetGiftsQuery(
    { category: id, page: 1, limit: 6 },
    { skip: !id }
  );
  const [updateGift, updateState] = useUpdateGiftMutation();
  const [createGift, createState] = useCreateGiftMutation();
  const [deleteGift, deleteState] = useDeleteGiftMutation();
  const categories = categoriesQuery.currentData ?? [];
  const category = categories.find((item) => item._id === id);
  const gifts = giftsQuery.currentData?.data ?? [];
  const saving = updateState.isLoading || createState.isLoading;
  const giftCount = giftsQuery.currentData?.pagination.total ?? gifts.length;

  const openCreateDialog = (slot?: number) => {
    setGiftToEdit(null);
    setCreateSlot(slot);
    setIsGiftDialogOpen(true);
  };

  const openEditDialog = (gift: Gift) => {
    setGiftToEdit(gift);
    setCreateSlot(undefined);
    setIsGiftDialogOpen(true);
  };

  const closeGiftDialog = () => {
    if (saving) return;
    setIsGiftDialogOpen(false);
    setGiftToEdit(null);
    setCreateSlot(undefined);
  };

  const handleSaveGift = async (input: GiftInput) => {
    try {
      if (giftToEdit) {
        await updateGift({ id: giftToEdit._id, ...input }).unwrap();
        toast.success("Gift updated.");
      } else {
        await createGift(input).unwrap();
        toast.success("Gift created.");
      }
      setIsGiftDialogOpen(false);
      setGiftToEdit(null);
      setCreateSlot(undefined);
    } catch (error) {
      toast.error(normalizeApiError(error).message);
      throw error;
    }
  };

  const handleToggleGift = async (gift: Gift) => {
    setTogglingId(gift._id);
    try {
      await updateGift({ id: gift._id, isActive: !gift.isActive }).unwrap();
      toast.success(gift.isActive ? "Gift hidden from the app." : "Gift is live in the app.");
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteGift = async () => {
    if (!giftToDelete) return;
    try {
      await deleteGift(giftToDelete._id).unwrap();
      toast.success("Gift deleted and its slot is now free.");
      setGiftToDelete(null);
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };

  const refresh = () => {
    void categoriesQuery.refetch();
    void giftsQuery.refetch();
  };

  const loading =
    (categoriesQuery.isLoading && !categoriesQuery.currentData) ||
    (giftsQuery.isLoading && !giftsQuery.currentData);
  const error = categoriesQuery.error ?? giftsQuery.error;

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center rounded-2xl border border-[#362168] bg-[#1F1142]">
        <span className="inline-flex items-center gap-2 text-xs text-slate-400">
          <LoaderCircle className="h-4 w-4 animate-spin text-[#6DF8FB]" />
          Loading category…
        </span>
      </div>
    );
  }

  if (error || !category) {
    return (
      <div className="space-y-4 rounded-2xl border border-[#362168] bg-[#1F1142] p-6">
        <Link to={ROUTES.GIFTS} className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to gifts
        </Link>
        <div role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
          {error ? normalizeApiError(error).message : "This gift category could not be found."}
        </div>
        {error && (
          <button type="button" onClick={refresh} className="text-xs font-semibold text-[#6DF8FB] hover:text-white">
            Retry
          </button>
        )}
      </div>
    );
  }

  const giftsBySlot = new Map(gifts.map((gift) => [gift.sortOrder, gift]));
  const imageUrl = getGiftAssetUrl(category.icon);
  const isFull = giftCount >= 6;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to={ROUTES.GIFTS} className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition-colors hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> All gift categories
        </Link>
        <button
          type="button"
          onClick={refresh}
          disabled={categoriesQuery.isFetching || giftsQuery.isFetching}
          className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#362168] bg-[#1F1142] px-3 text-xs font-semibold text-slate-300 hover:border-[#6DF8FB]/40 hover:text-white disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${giftsQuery.isFetching ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      <header className="flex flex-col gap-4 rounded-2xl border border-[#362168] bg-[#1F1142] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-[#362168] bg-[#130538] text-slate-500">
            {imageUrl ? <img src={imageUrl} alt="" className="h-full w-full object-cover" /> : <GiftIcon className="h-6 w-6" />}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-xl font-bold text-white">{category.name}</h1>
              <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-semibold ${
                category.isActive
                  ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-200"
                  : "border-slate-400/20 bg-slate-400/10 text-slate-300"
              }`}>
                {category.isActive ? <CheckCircle2 className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                {category.isActive ? "Active" : "Hidden"}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {giftCount} of 6 slots filled <span className="px-1 text-slate-600">·</span>
              {6 - giftCount} {6 - giftCount === 1 ? "slot" : "slots"} available
            </p>
            {!category.isActive && (
              <p className="mt-1 text-[10px] text-amber-200/80">This category is hidden from the app until activated.</p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => openCreateDialog()}
          disabled={isFull}
          title={isFull ? "A category can contain at most 6 gifts" : undefined}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#6DF8FB] px-4 text-xs font-bold text-[#130538] transition-colors hover:bg-[#8dfbfc] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Add gift
        </button>
      </header>

      {giftsQuery.error && (
        <div role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
          Could not refresh gifts: {normalizeApiError(giftsQuery.error).message}
        </div>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Gift slots</h2>
            <p className="mt-1 text-[11px] text-slate-500">Slot order determines how gifts appear in this category.</p>
          </div>
          {giftsQuery.isFetching && (
            <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500">
              <LoaderCircle className="h-3 w-3 animate-spin" /> Updating
            </span>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((slot) => {
            const gift = giftsBySlot.get(slot);
            return gift ? (
              <GiftSlotCard
                key={gift._id}
                gift={gift}
                slot={slot}
                toggling={togglingId === gift._id}
                disabled={Boolean(togglingId)}
                onEdit={() => openEditDialog(gift)}
                onMove={() => openEditDialog(gift)}
                onDelete={() => setGiftToDelete(gift)}
                onToggle={() => void handleToggleGift(gift)}
              />
            ) : (
              <button
                key={slot}
                type="button"
                onClick={() => openCreateDialog(slot)}
                disabled={isFull}
                className="group flex min-h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-[#4B3673] bg-[#1F1142]/60 p-5 text-center transition-colors hover:border-[#6DF8FB]/50 hover:bg-[#1F1142] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="mb-3 grid h-10 w-10 place-items-center rounded-xl border border-[#362168] bg-[#130538] text-slate-500 transition-colors group-hover:text-[#6DF8FB]">
                  <Plus className="h-5 w-5" />
                </span>
                <span className="text-xs font-semibold text-slate-300">Add gift</span>
                <span className="mt-1 text-[10px] text-slate-500">Slot {slot} · first free slot is assigned</span>
              </button>
            );
          })}
        </div>
      </section>

      {isGiftDialogOpen && (
        <GiftFormDialog
          key={giftToEdit?._id ?? `new-gift-${id}-${createSlot ?? "first"}`}
          isOpen
          categories={categories}
          gift={giftToEdit}
          initialCategoryId={giftToEdit ? undefined : category._id}
          initialSortOrder={giftToEdit ? undefined : createSlot}
          isSaving={saving}
          onClose={closeGiftDialog}
          onSubmit={handleSaveGift}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(giftToDelete)}
        onClose={() => setGiftToDelete(null)}
        onConfirm={handleDeleteGift}
        title="Delete gift?"
        description={`Delete ${giftToDelete?.name ?? "this gift"} permanently? Its slot will become free. To pause a gift without removing it, make it inactive instead.`}
        confirmLabel="Delete gift"
        isDestructive
        isLoading={deleteState.isLoading}
      />
    </div>
  );
}

function GiftSlotCard({
  gift,
  slot,
  toggling,
  disabled,
  onEdit,
  onMove,
  onDelete,
  onToggle,
}: {
  gift: Gift;
  slot: number;
  toggling: boolean;
  disabled: boolean;
  onEdit: () => void;
  onMove: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  const imageUrl = getGiftAssetUrl(gift.emoji);
  const commissionPercent =
    gift.adminCommissionPercent ?? gift.effectiveCommissionPercent;

  return (
    <article className={`rounded-2xl border border-[#362168] bg-[#1F1142] p-4 transition-colors ${
      gift.isActive ? "hover:border-[#6DF8FB]/25" : "opacity-65 grayscale-[0.25]"
    }`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#362168] bg-[#130538] text-slate-500">
            {imageUrl ? <img src={imageUrl} alt={gift.name} className="h-full w-full object-contain p-1.5" /> : <GiftIcon className="h-6 w-6" />}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{gift.name}</p>
            <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-amber-400/15 bg-amber-400/[0.06] px-2 py-1 text-[10px] font-semibold text-amber-100">
              <Gem className="h-3 w-3" /> {formatGiftPrice(gift.price)} diamonds
            </span>
            <span className="mt-1 block text-[10px] font-medium text-slate-400">
              {commissionPercent}% commission
              {gift.adminCommissionPercent == null ? " (default)" : ""}
            </span>
          </div>
        </div>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button
              type="button"
              aria-label={`Actions for ${gift.name}`}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#362168] bg-[#130538] text-slate-300 hover:border-[#6DF8FB]/40 hover:text-[#6DF8FB]"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={6}
              className="z-50 min-w-[180px] rounded-xl border border-[#362168] bg-[#1F1142] p-1.5 shadow-2xl"
            >
              <DropdownMenu.Item
                onSelect={onEdit}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-300 outline-none hover:bg-[#2A1A50] hover:text-white focus:bg-[#2A1A50]"
              >
                <Pencil className="h-3.5 w-3.5 text-[#6DF8FB]" /> Edit gift
              </DropdownMenu.Item>
              <DropdownMenu.Item
                onSelect={onMove}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-300 outline-none hover:bg-[#2A1A50] hover:text-white focus:bg-[#2A1A50]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-slate-400" /> Move to category
              </DropdownMenu.Item>
              <DropdownMenu.Separator className="my-1 h-px bg-[#362168]" />
              <DropdownMenu.Item
                onSelect={onDelete}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-200 outline-none hover:bg-rose-400/10 focus:bg-rose-400/10"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete gift
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-[#362168]/80 pt-3">
        <span className="rounded-md border border-[#362168] bg-[#130538]/70 px-2 py-1 font-mono text-[10px] text-slate-400">
          SLOT {slot}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={gift.isActive}
          aria-label={`${gift.isActive ? "Deactivate" : "Activate"} ${gift.name}`}
          disabled={disabled}
          onClick={onToggle}
          className="inline-flex items-center gap-2 rounded-lg px-1 py-1 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${gift.isActive ? "bg-emerald-500" : "bg-slate-600"}`}>
            <span className={`h-4 w-4 rounded-full bg-white transition-transform duration-200 ${gift.isActive ? "translate-x-4" : "translate-x-0"}`} />
          </span>
          <span className={`text-[11px] font-medium ${gift.isActive ? "text-emerald-200" : "text-slate-400"}`}>
            {toggling ? <Clock3 className="h-3.5 w-3.5 animate-pulse" /> : gift.isActive ? <><Eye className="mr-1 inline h-3.5 w-3.5" />Active</> : <><EyeOff className="mr-1 inline h-3.5 w-3.5" />Hidden</>}
          </span>
        </button>
      </div>
    </article>
  );
}

export default GiftCategoryDetailsPage;
