import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Gem, Gift as GiftIcon, ImagePlus, Loader2, Upload, X } from "lucide-react";
import type { Gift, GiftCategory, GiftInput } from "@/api/giftsApi";
import { useGetGiftsQuery } from "@/api/giftsApi";
import { normalizeApiError } from "@/api/apiError";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  formatGiftPrice,
  getGiftAssetUrl,
  getGiftCategoryId,
  getGiftFieldErrors,
} from "../utils";

interface GiftFormDialogProps {
  isOpen: boolean;
  categories: GiftCategory[];
  gift: Gift | null;
  initialCategoryId?: string;
  initialSortOrder?: number;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (input: GiftInput) => Promise<void>;
}

const IMAGE_TYPES = new Set(["image/png", "image/webp", "image/jpeg"]);

export function GiftFormDialog({
  isOpen,
  categories,
  gift,
  initialCategoryId,
  initialSortOrder,
  isSaving,
  onClose,
  onSubmit,
}: GiftFormDialogProps) {
  const originalCategoryId = gift ? getGiftCategoryId(gift) : undefined;
  const [categoryId, setCategoryId] = useState(
    originalCategoryId ?? initialCategoryId ?? categories[0]?._id ?? ""
  );
  const [name, setName] = useState(gift?.name ?? "");
  const [price, setPrice] = useState(gift ? String(gift.price) : "");
  const [commissionPercent, setCommissionPercent] = useState(
    gift?.adminCommissionPercent == null ? "" : String(gift.adminCommissionPercent)
  );
  const [slot, setSlot] = useState(
    gift ? String(gift.sortOrder) : initialSortOrder ? String(initialSortOrder) : "first"
  );
  const [isActive, setIsActive] = useState(gift?.isActive ?? true);
  const [emojiFile, setEmojiFile] = useState<File>();
  const [svgaFile, setSvgaFile] = useState<File>();
  const [emojiPreview, setEmojiPreview] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const slotsQuery = useGetGiftsQuery(
    { category: categoryId, page: 1, limit: 6 },
    { skip: !categoryId }
  );
  const selectedCategory = categories.find((category) => category._id === categoryId);
  const availableCategories = categories.filter(
    (category) => category.giftCount < 6 || category._id === originalCategoryId
  );
  const occupiedSlots = useMemo(
    () =>
      new Set(
        (slotsQuery.currentData?.data ?? [])
          .filter((item) => item._id !== gift?._id)
          .map((item) => item.sortOrder)
      ),
    [gift?._id, slotsQuery.currentData]
  );
  const freeSlots = [1, 2, 3, 4, 5, 6].filter((value) => !occupiedSlots.has(value));
  const categoryFull = Boolean(
    selectedCategory &&
      selectedCategory.giftCount >= 6 &&
      selectedCategory._id !== originalCategoryId
  );

  useEffect(() => {
    if (!emojiPreview.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(emojiPreview);
  }, [emojiPreview]);

  const cleanName = name.trim();
  const priceValue = Number(price);
  const chosenFreeSlot = freeSlots[0];
  const hasChanges =
    !gift ||
    categoryId !== originalCategoryId ||
    cleanName !== gift.name ||
    price.trim() === "" ||
    priceValue !== gift.price ||
    (commissionPercent.trim() === ""
      ? gift.adminCommissionPercent != null
      : Number(commissionPercent) !== gift.adminCommissionPercent) ||
    (slot === "first"
      ? chosenFreeSlot != null && chosenFreeSlot !== gift.sortOrder
      : Number(slot) !== gift.sortOrder) ||
    isActive !== gift.isActive ||
    Boolean(emojiFile) ||
    Boolean(svgaFile);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!categoryId) nextErrors.category = "Choose a category.";
    if (!cleanName || cleanName.length > 50) {
      nextErrors.name = "Enter a gift name between 1 and 50 characters.";
    }
    if (price.trim() === "" || !Number.isInteger(priceValue) || priceValue < 0 || priceValue > 1_000_000_000) {
      nextErrors.price = "Price must be a whole number between 0 and 1,000,000,000 diamonds.";
    }
    if (
      commissionPercent.trim() !== "" &&
      (!Number.isInteger(Number(commissionPercent)) ||
        Number(commissionPercent) < 0 ||
        Number(commissionPercent) > 100)
    ) {
      nextErrors.commissionPercent = "Commission must be a whole number from 0 to 100.";
    }
    if (slot !== "first" && (!Number.isInteger(Number(slot)) || Number(slot) < 1 || Number(slot) > 6)) {
      nextErrors.sortOrder = "Choose a slot from 1 to 6.";
    }
    if (!gift && !emojiFile) nextErrors.giftEmoji = "Choose an emoji image.";
    if (!gift && !svgaFile) nextErrors.giftSvga = "Choose an SVGA animation.";
    if (emojiFile && !IMAGE_TYPES.has(emojiFile.type) && !/\.(png|jpe?g|webp)$/i.test(emojiFile.name)) {
      nextErrors.giftEmoji = "Use a PNG, JPG or WebP image.";
    }
    if (svgaFile && !/\.svga$/i.test(svgaFile.name)) {
      nextErrors.giftSvga = "Choose an .svga animation file.";
    }
    if (categoryFull) nextErrors.category = "This category already has 6 gifts.";
    if (freeSlots.length === 0 && !gift) nextErrors.sortOrder = "This category has no free gift slots.";
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    if (slotsQuery.isLoading || slotsQuery.isFetching) {
      setErrors({ sortOrder: "Checking available slots. Please wait a moment." });
      return;
    }

    const input: GiftInput = {};
    if (!gift || categoryId !== originalCategoryId) input.category = categoryId;
    if (!gift || cleanName !== gift.name) input.name = cleanName;
    if (!gift || priceValue !== gift.price) input.price = priceValue;
    if (!gift && commissionPercent.trim() !== "") {
      input.adminCommissionPercent = Number(commissionPercent);
    } else if (gift && commissionPercent.trim() === "" && gift.adminCommissionPercent != null) {
      input.adminCommissionPercent = null;
    } else if (
      gift &&
      commissionPercent.trim() !== "" &&
      Number(commissionPercent) !== gift.adminCommissionPercent
    ) {
      input.adminCommissionPercent = Number(commissionPercent);
    }
    if (!gift || isActive !== gift.isActive) input.isActive = isActive;
    if (emojiFile) input.giftEmoji = emojiFile;
    if (svgaFile) input.giftSvga = svgaFile;

    if (!gift) {
      if (slot !== "first") input.sortOrder = Number(slot);
    } else if (slot !== "first" && Number(slot) !== gift.sortOrder) {
      input.sortOrder = Number(slot);
    } else if (
      slot === "first" &&
      chosenFreeSlot != null &&
      (categoryId !== originalCategoryId || chosenFreeSlot !== gift.sortOrder)
    ) {
      input.sortOrder = chosenFreeSlot;
    }

    if (gift && !Object.keys(input).length) return;
    setErrors({});
    try {
      await onSubmit(input);
    } catch (error) {
      setErrors(getGiftFieldErrors(error));
    }
  };

  const fixedCategory = !gift && Boolean(initialCategoryId);
  const imageUrl = emojiPreview || getGiftAssetUrl(gift?.emoji);
  const selectedSlotValue = slot === "first" ? "first" : slot;

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && !isSaving && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[92vh] w-[calc(100%-1.5rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border border-[#362168] bg-[#1F1142] p-5 shadow-2xl sm:p-7">
          <div className="flex items-start justify-between gap-4 border-b border-[#362168] pb-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-[#6DF8FB]/25 bg-[#6DF8FB]/10 text-[#6DF8FB]">
                <GiftIcon className="h-5 w-5" />
              </span>
              <div>
                <Dialog.Title className="text-lg font-bold text-white">
                  {gift ? "Edit gift" : "Add a gift"}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs text-slate-400">
                  Keep the gift name, price and assets clear for the app store.
                </Dialog.Description>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              aria-label="Close gift dialog"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-[#2A1A50] hover:text-white disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-300">Category</span>
                <Select
                  value={categoryId}
                  onValueChange={(value) => {
                    setCategoryId(value);
                    setSlot("first");
                    setErrors((current) => ({ ...current, category: undefined, sortOrder: undefined }));
                  }}
                  disabled={fixedCategory}
                >
                  <SelectTrigger aria-invalid={Boolean(errors.category)} className="h-11 aria-[invalid=true]:border-rose-400/60">
                    <SelectValue placeholder="Choose a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCategories.map((category) => (
                      <SelectItem key={category._id} value={category._id}>
                        {category.name} · {Math.max(0, 6 - category.giftCount)} slots left
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category && <span className="block text-[11px] text-rose-300">{errors.category}</span>}
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-300">Gift name</span>
                <input
                  autoFocus
                  value={name}
                  maxLength={50}
                  onChange={(event) => {
                    setName(event.target.value);
                    setErrors((current) => ({ ...current, name: undefined }));
                  }}
                  aria-invalid={Boolean(errors.name)}
                  className="h-11 w-full rounded-xl border border-[#362168] bg-[#130538] px-3.5 text-sm text-white outline-none focus:border-[#6DF8FB]/60 aria-[invalid=true]:border-rose-400/60"
                  placeholder="e.g. Rose"
                />
                <span className="flex justify-between text-[10px] text-slate-500">
                  {errors.name ? <span className="text-rose-300">{errors.name}</span> : <span>Unique within its category.</span>}
                  <span>{name.length}/50</span>
                </span>
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-300">Price (diamonds)</span>
                <span className="relative block">
                  <Gem className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-300" />
                  <input
                    type="number"
                    min={0}
                    max={1_000_000_000}
                    step={1}
                    value={price}
                    onChange={(event) => {
                      setPrice(event.target.value);
                      setErrors((current) => ({ ...current, price: undefined }));
                    }}
                    aria-invalid={Boolean(errors.price)}
                    className="h-11 w-full rounded-xl border border-[#362168] bg-[#130538] pl-9 pr-3.5 text-sm text-white outline-none focus:border-[#6DF8FB]/60 aria-[invalid=true]:border-rose-400/60"
                    placeholder="10"
                  />
                </span>
                {errors.price && <span className="block text-[11px] text-rose-300">{errors.price}</span>}
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-300">Gift slot</span>
                <Select
                  value={selectedSlotValue}
                  onValueChange={(value) => {
                    setSlot(value);
                    setErrors((current) => ({ ...current, sortOrder: undefined }));
                  }}
                >
                  <SelectTrigger aria-invalid={Boolean(errors.sortOrder)} className="h-11 aria-[invalid=true]:border-rose-400/60">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="first">First free slot</SelectItem>
                    {freeSlots.map((freeSlot) => (
                      <SelectItem key={freeSlot} value={String(freeSlot)}>
                        Slot {freeSlot}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.sortOrder && <span className="block text-[11px] text-rose-300">{errors.sortOrder}</span>}
                {slotsQuery.isFetching && <span className="block text-[10px] text-slate-500">Checking free slots…</span>}
                {slotsQuery.isError && (
                  <span className="flex items-center justify-between gap-2 text-[10px] text-rose-300">
                    <span>Could not check free slots: {normalizeApiError(slotsQuery.error).message}</span>
                    <button type="button" onClick={() => void slotsQuery.refetch()} className="font-semibold underline underline-offset-2">
                      Retry
                    </button>
                  </span>
                )}
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Admin commission (%)</span>
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={commissionPercent}
                onChange={(event) => {
                  setCommissionPercent(event.target.value);
                  setErrors((current) => ({ ...current, commissionPercent: undefined }));
                }}
                aria-invalid={Boolean(errors.commissionPercent)}
                className="h-11 w-full rounded-xl border border-[#362168] bg-[#130538] px-3.5 text-sm text-white outline-none focus:border-[#6DF8FB]/60 aria-[invalid=true]:border-rose-400/60"
                placeholder="Use default"
              />
              <span className="block text-[10px] text-slate-500">
                Leave blank to use the current gift default. Clear an override to restore the default.
              </span>
              {errors.commissionPercent && (
                <span className="block text-[11px] text-rose-300">{errors.commissionPercent}</span>
              )}
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-slate-300">Emoji image</span>
                <label className="flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#362168] bg-[#130538] px-3 text-xs font-semibold text-slate-300 transition-colors hover:border-[#6DF8FB]/40 hover:text-white">
                  <ImagePlus className="h-4 w-4 text-[#6DF8FB]" />
                  {emojiFile ? "Replace image" : gift ? "Choose replacement" : "Choose PNG, JPG or WebP"}
                  <input
                    type="file"
                    accept="image/png,image/webp,image/jpeg"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      setEmojiFile(file);
                      setEmojiPreview(file ? URL.createObjectURL(file) : "");
                      event.currentTarget.value = "";
                      setErrors((current) => ({ ...current, giftEmoji: undefined }));
                    }}
                  />
                </label>
                <div className="flex min-h-14 items-center gap-3 rounded-xl border border-[#362168] bg-[#130538]/70 px-3 py-2">
                  <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-[#362168] bg-[#1F1142] text-slate-500">
                    {imageUrl ? <img src={imageUrl} alt="Gift emoji preview" className="h-full w-full object-contain" /> : <GiftIcon className="h-5 w-5" />}
                  </span>
                  <span className="min-w-0 truncate text-[10px] text-slate-400">{emojiFile?.name ?? (gift?.emoji ? "Current image" : "No image selected")}</span>
                </div>
                {errors.giftEmoji && <span className="block text-[11px] text-rose-300">{errors.giftEmoji}</span>}
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-slate-300">SVGA animation</span>
                <label className="flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#362168] bg-[#130538] px-3 text-xs font-semibold text-slate-300 transition-colors hover:border-[#6DF8FB]/40 hover:text-white">
                  <Upload className="h-4 w-4 text-[#6DF8FB]" />
                  {svgaFile ? "Replace animation" : gift ? "Choose replacement" : "Choose .svga file"}
                  <input
                    type="file"
                    accept=".svga"
                    className="sr-only"
                    onChange={(event) => {
                      setSvgaFile(event.target.files?.[0]);
                      event.currentTarget.value = "";
                      setErrors((current) => ({ ...current, giftSvga: undefined }));
                    }}
                  />
                </label>
                <div className="flex h-14 items-center gap-2 rounded-xl border border-[#362168] bg-[#130538]/70 px-3 text-xs text-slate-400">
                  <Upload className="h-4 w-4 shrink-0 text-slate-500" />
                  <span className="truncate">{svgaFile?.name ?? (gift?.svga ? "Current animation retained" : "No animation selected")}</span>
                </div>
                {errors.giftSvga && <span className="block text-[11px] text-rose-300">{errors.giftSvga}</span>}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#362168] bg-[#130538]/70 px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-white">Active in the gift picker</p>
                <p className="mt-0.5 text-[10px] text-slate-500">Inactive gifts stay here but are hidden from users.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isActive}
                aria-label="Gift active"
                onClick={() => setIsActive((active) => !active)}
                className={`inline-flex h-6 w-11 shrink-0 items-center justify-start rounded-full p-0.5 transition-colors ${
                  isActive ? "bg-emerald-500" : "bg-slate-600"
                }`}
              >
                <span className={`h-5 w-5 rounded-full bg-white transition-transform duration-200 ${isActive ? "translate-x-5" : "translate-x-0"}`} />
              </button>
            </div>

            <p className="rounded-xl border border-[#362168] bg-[#130538]/60 px-3.5 py-3 text-[10px] leading-relaxed text-slate-500">
              {selectedCategory ? `${selectedCategory.name} has ${freeSlots.length} free slots available.` : "Choose a category to see its available slots."}
              {price !== "" && Number.isInteger(priceValue) && priceValue >= 0 ? ` This gift costs ${formatGiftPrice(priceValue)} diamonds.` : ""}
            </p>

            <div className="flex justify-end gap-2 border-t border-[#362168] pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isSaving}
                className="rounded-xl border border-[#362168] bg-[#2A1A50] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving || slotsQuery.isFetching || slotsQuery.isError || (!hasChanges && Boolean(gift))}
                className="inline-flex items-center gap-2 rounded-xl bg-[#6DF8FB] px-5 py-2.5 text-xs font-bold text-[#130538] transition-colors hover:bg-[#8dfbfc] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {gift ? "Save changes" : "Create gift"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
