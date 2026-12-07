import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { FolderHeart, ImagePlus, Loader2, X } from "lucide-react";
import type { GiftCategory, GiftCategoryInput } from "@/api/giftsApi";
import { getGiftAssetUrl, getGiftFieldErrors } from "../utils";

interface CategoryFormDialogProps {
  isOpen: boolean;
  category: GiftCategory | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (input: GiftCategoryInput) => Promise<void>;
}

export function CategoryFormDialog({
  isOpen,
  category,
  isSaving,
  onClose,
  onSubmit,
}: CategoryFormDialogProps) {
  const [name, setName] = useState(category?.name ?? "");
  const [sortOrder, setSortOrder] = useState(String(category?.sortOrder ?? 0));
  const [isActive, setIsActive] = useState(category?.isActive ?? true);
  const [image, setImage] = useState<File>();
  const [imagePreview, setImagePreview] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  useEffect(() => {
    if (!imagePreview.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const cleanName = name.trim();
  const orderValue = sortOrder.trim() === "" ? undefined : Number(sortOrder);
  const hasChanges =
    !category ||
    cleanName !== category.name ||
    (orderValue != null && orderValue !== category.sortOrder) ||
    isActive !== category.isActive ||
    Boolean(image);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!cleanName || cleanName.length > 50) {
      nextErrors.name = "Enter a category name between 1 and 50 characters.";
    }
    if (
      orderValue != null &&
      (!Number.isInteger(orderValue) || orderValue < 0 || orderValue > 10000)
    ) {
      nextErrors.sortOrder = "Order must be a whole number between 0 and 10,000.";
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const input: GiftCategoryInput = {};
    if (!category || cleanName !== category.name) input.name = cleanName;
    if (orderValue != null && (!category || orderValue !== category.sortOrder)) {
      input.sortOrder = orderValue;
    }
    if (!category || isActive !== category.isActive) input.isActive = isActive;
    if (image) input.image = image;
    if (category && !Object.keys(input).length) return;

    setErrors({});
    try {
      await onSubmit(input);
    } catch (error) {
      setErrors(getGiftFieldErrors(error));
    }
  };

  const imageUrl = imagePreview || getGiftAssetUrl(category?.icon);

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && !isSaving && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[92vh] w-[calc(100%-1.5rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border border-[#362168] bg-[#1F1142] p-5 shadow-2xl sm:p-7">
          <div className="flex items-start justify-between gap-4 border-b border-[#362168] pb-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-[#6DF8FB]/25 bg-[#6DF8FB]/10 text-[#6DF8FB]">
                <FolderHeart className="h-5 w-5" />
              </span>
              <div>
                <Dialog.Title className="text-lg font-bold text-white">
                  {category ? "Edit category" : "Create category"}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs text-slate-400">
                  Categories organize the gifts shown in the app.
                </Dialog.Description>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              aria-label="Close category dialog"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-[#2A1A50] hover:text-white disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Category name</span>
              <input
                autoFocus
                value={name}
                maxLength={50}
                onChange={(event) => {
                  setName(event.target.value);
                  setErrors((current) => ({ ...current, name: undefined }));
                }}
                aria-invalid={Boolean(errors.name)}
                className="h-11 w-full rounded-xl border border-[#362168] bg-[#130538] px-3.5 text-sm text-white outline-none transition-colors placeholder:text-slate-600 focus:border-[#6DF8FB]/60 aria-[invalid=true]:border-rose-400/60"
                placeholder="e.g. Love"
              />
              <span className="flex justify-between text-[10px] text-slate-500">
                {errors.name ? <span className="text-rose-300">{errors.name}</span> : <span>Use a clear, memorable name.</span>}
                <span>{name.length}/50</span>
              </span>
            </label>

            <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-300">Display order</span>
                <input
                  type="number"
                  min={0}
                  max={10000}
                  step={1}
                  value={sortOrder}
                  onChange={(event) => {
                    setSortOrder(event.target.value);
                    setErrors((current) => ({ ...current, sortOrder: undefined }));
                  }}
                  aria-invalid={Boolean(errors.sortOrder)}
                  className="h-11 w-full rounded-xl border border-[#362168] bg-[#130538] px-3.5 text-sm text-white outline-none focus:border-[#6DF8FB]/60 aria-[invalid=true]:border-rose-400/60"
                />
                {errors.sortOrder && <span className="block text-[11px] text-rose-300">{errors.sortOrder}</span>}
              </label>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-slate-300">Category icon</span>
                <label className="flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#362168] bg-[#130538] px-3 text-xs font-semibold text-slate-300 transition-colors hover:border-[#6DF8FB]/40 hover:text-white">
                  <ImagePlus className="h-4 w-4 text-[#6DF8FB]" />
                  Choose image
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      setImage(file);
                      setImagePreview(file ? URL.createObjectURL(file) : "");
                      event.currentTarget.value = "";
                      setErrors((current) => ({ ...current, image: undefined }));
                    }}
                  />
                </label>
              </div>
            </div>

            {errors.image && <p className="text-[11px] text-rose-300">{errors.image}</p>}

            <div className="flex items-center gap-3 rounded-xl border border-[#362168] bg-[#130538]/70 p-3">
              <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#362168] bg-[#1F1142] text-slate-500">
                {imageUrl ? (
                  <img src={imageUrl} alt="Category icon preview" className="h-full w-full object-cover" />
                ) : (
                  <FolderHeart className="h-6 w-6" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">{image?.name ?? (category?.icon ? "Current category icon" : "No icon selected")}</p>
                <p className="mt-1 text-[10px] text-slate-500">An icon helps users recognize this category.</p>
              </div>
              {image && (
                <button
                  type="button"
                  onClick={() => {
                    setImage(undefined);
                    setImagePreview("");
                  }}
                  className="text-[10px] font-semibold text-slate-400 hover:text-white"
                >
                  Remove
                </button>
              )}
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#362168] bg-[#130538]/70 px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-white">Visible in the app</p>
                <p className="mt-0.5 text-[10px] text-slate-500">Inactive categories are hidden from users.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isActive}
                aria-label="Category active"
                onClick={() => setIsActive((active) => !active)}
                className={`inline-flex h-6 w-11 shrink-0 items-center justify-start rounded-full p-0.5 transition-colors ${
                  isActive ? "bg-emerald-500" : "bg-slate-600"
                }`}
              >
                <span className={`h-5 w-5 rounded-full bg-white transition-transform duration-200 ${isActive ? "translate-x-5" : "translate-x-0"}`} />
              </button>
            </div>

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
                disabled={isSaving || (Boolean(category) && !hasChanges)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#6DF8FB] px-5 py-2.5 text-xs font-bold text-[#130538] transition-colors hover:bg-[#8dfbfc] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {category ? "Save category" : "Create category"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
