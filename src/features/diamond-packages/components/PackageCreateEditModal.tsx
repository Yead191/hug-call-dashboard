import { useState } from "react";
import type { FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Gem, Loader2, X } from "lucide-react";
import type {
  CoinPackage,
  CoinPackageInput,
} from "../types/diamondPackage.types";
import {
  formatCoinPackagePrice,
  hasStandardDiamondRate,
} from "../types/diamondPackage.types";
import { normalizeApiError } from "@/api/apiError";

interface PackageCreateEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  packageToEdit: CoinPackage | null;
  onSubmit: (data: CoinPackageInput) => Promise<void>;
}

interface FormErrors {
  quantity?: string;
  price?: string;
  disCountPercentage?: string;
  rate?: string;
  form?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getServerErrors(error: unknown): FormErrors {
  if (!isRecord(error) || !isRecord(error.data)) {
    return { form: normalizeApiError(error).message };
  }

  const rawErrors = error.data.errors;
  const fieldErrors: FormErrors = {};
  const normalizedErrors = normalizeApiError(error).fieldErrors;
  if (normalizedErrors) {
    Object.entries(normalizedErrors).forEach(([path, messages]) => {
      const field = path.split(/[.[\]]+/).filter(Boolean).pop();
      if (
        messages[0] &&
        (field === "quantity" || field === "price" || field === "disCountPercentage")
      ) {
        fieldErrors[field] = messages[0];
      }
    });
  }
  if (Array.isArray(rawErrors)) {
    rawErrors.forEach((item) => {
      if (!isRecord(item) || typeof item.message !== "string") return;
      const path = Array.isArray(item.path) ? item.path : [];
      const field = path[path.length - 1];
      if (
        typeof field === "string" &&
        (field === "quantity" || field === "price" || field === "disCountPercentage")
      ) {
        fieldErrors[field] = item.message;
      }
    });
  } else if (isRecord(rawErrors)) {
    for (const field of ["quantity", "price", "disCountPercentage"] as const) {
      const value = rawErrors[field];
      if (typeof value === "string") fieldErrors[field] = value;
      else if (Array.isArray(value) && typeof value[0] === "string") {
        fieldErrors[field] = value[0];
      }
    }
  }

  if (Object.keys(fieldErrors).length > 0) return fieldErrors;
  return { form: normalizeApiError(error).message };
}

function PackageForm({
  packageToEdit,
  onClose,
  onSubmit,
}: {
  packageToEdit: CoinPackage | null;
  onClose: () => void;
  onSubmit: (data: CoinPackageInput) => Promise<void>;
}) {
  const isEdit = Boolean(packageToEdit);
  const [quantity, setQuantity] = useState(packageToEdit ? String(packageToEdit.quantity) : "");
  const [price, setPrice] = useState(packageToEdit ? String(packageToEdit.price) : "");
  const [discount, setDiscount] = useState(
    packageToEdit?.disCountPercentage == null ? "" : String(packageToEdit.disCountPercentage)
  );
  const [isActive, setIsActive] = useState(packageToEdit?.isActive ?? true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const quantityValue = Number(quantity);
  const priceValue = Number(price);
  const discountValue = discount === "" ? undefined : Number(discount);
  const previewReady =
    quantity !== "" &&
    price !== "" &&
    Number.isFinite(quantityValue) &&
    Number.isInteger(quantityValue) &&
    quantityValue >= 1 &&
    Number.isFinite(priceValue) &&
    priceValue >= 0;
  const payablePrice =
    previewReady && discountValue != null && discountValue > 0
      ? priceValue * (1 - discountValue / 100)
      : priceValue;
  const rateError =
    previewReady && !hasStandardDiamondRate(priceValue, quantityValue)
      ? "Keep the standard rate: 100 taka for every 10,000 diamonds."
      : undefined;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};

    if (
      quantity.trim() === "" ||
      !Number.isFinite(quantityValue) ||
      !Number.isInteger(quantityValue) ||
      quantityValue < 1
    ) {
      nextErrors.quantity = "Enter a whole number of at least 1 diamond.";
    }
    if (price.trim() === "" || !Number.isFinite(priceValue) || priceValue < 0) {
      nextErrors.price = "Enter a price of 0 or more.";
    }
    if (
      discountValue != null &&
      (!Number.isFinite(discountValue) || discountValue < 0 || discountValue > 100)
    ) {
      nextErrors.disCountPercentage = "Discount must be between 0 and 100.";
    }
    if (rateError) nextErrors.rate = rateError;
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await onSubmit({
        quantity: quantityValue,
        price: priceValue,
        isActive,
        ...(discountValue == null ? {} : { disCountPercentage: discountValue }),
      });
    } catch (error) {
      setErrors(getServerErrors(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "h-11 w-full rounded-xl border border-[#362168] bg-[#130538] px-3.5 text-sm text-white outline-none transition-colors placeholder:text-slate-600 focus:border-[#6DF8FB]/60 aria-[invalid=true]:border-rose-400/60";

  return (
    <Dialog.Root open onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[92vh] w-[calc(100%-1.5rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border border-[#362168] bg-[#1F1142] p-5 shadow-2xl sm:p-7">
          <div className="flex items-start justify-between gap-4 border-b border-[#362168] pb-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-[#6DF8FB]/25 bg-[#6DF8FB]/10 text-[#6DF8FB]">
                <Gem className="h-5 w-5" />
              </span>
              <div>
                <Dialog.Title className="text-lg font-bold text-white">
                  {isEdit ? "Edit diamond package" : "Create diamond package"}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs text-slate-400">
                  Configure diamonds, package price, discount and app-store visibility.
                </Dialog.Description>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              aria-label="Close package dialog"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-[#2A1A50] hover:text-white disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={(event) => void submit(event)} className="mt-5 grid gap-6 lg:grid-cols-5">
            <div className="space-y-4 lg:col-span-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-300">Diamonds <span className="text-rose-300">*</span></span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={quantity}
                  onChange={(event) => {
                    setQuantity(event.target.value);
                    setErrors((current) => ({
                      ...current,
                      quantity: undefined,
                      rate: undefined,
                      form: undefined,
                    }));
                  }}
                  aria-invalid={Boolean(errors.quantity)}
                  className={inputClass}
                  placeholder="10000"
                  required
                />
                {errors.quantity && <span className="block text-[11px] text-rose-300">{errors.quantity}</span>}
                {(errors.rate || rateError) && (
                  <span className="block text-[11px] text-rose-300">{errors.rate || rateError}</span>
                )}
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-300">Price (BDT) <span className="text-rose-300">*</span></span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={price}
                  onChange={(event) => {
                    setPrice(event.target.value);
                    setErrors((current) => ({
                      ...current,
                      price: undefined,
                      rate: undefined,
                      form: undefined,
                    }));
                  }}
                  aria-invalid={Boolean(errors.price)}
                  className={inputClass}
                  placeholder="100"
                  required
                />
                {errors.price && <span className="block text-[11px] text-rose-300">{errors.price}</span>}
                <span className="block text-[10px] text-slate-500">
                  Standard rate: 100 taka = 10,000 diamonds. Discount is applied to this price.
                </span>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-300">Discount percentage <span className="font-normal text-slate-500">(optional)</span></span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="any"
                  value={discount}
                  onChange={(event) => {
                    setDiscount(event.target.value);
                    setErrors((current) => ({
                      ...current,
                      disCountPercentage: undefined,
                      form: undefined,
                    }));
                  }}
                  aria-invalid={Boolean(errors.disCountPercentage)}
                  className={inputClass}
                  placeholder="10"
                />
                {errors.disCountPercentage && (
                  <span className="block text-[11px] text-rose-300">{errors.disCountPercentage}</span>
                )}
              </label>

              <div className="flex items-center justify-between rounded-xl border border-[#362168] bg-[#130538]/70 px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-white">Visible in the app store</p>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Hidden packages remain available in the admin catalog.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isActive}
                  aria-label="Package active in the app store"
                  onClick={() => setIsActive((active) => !active)}
                  className={`inline-flex h-6 w-11 shrink-0 items-center justify-start rounded-full p-0.5 transition-colors ${
                    isActive ? "bg-emerald-500" : "bg-slate-600"
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-full bg-white transition-transform duration-200 ease-in-out ${
                      isActive ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {errors.form && (
                <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-3 py-2 text-xs text-rose-200">
                  {errors.form}
                </p>
              )}
            </div>

            <aside className="lg:col-span-2">
              <div className="h-full rounded-2xl border border-[#362168] bg-[#130538] p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">Store preview</p>
                <div className="mt-5 rounded-2xl border border-[#6DF8FB]/15 bg-gradient-to-br from-[#21164a] to-[#1F1142] p-4">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-[#6DF8FB]/20 bg-[#6DF8FB]/10 text-[#6DF8FB]">
                    <Gem className="h-5 w-5" />
                  </span>
                  <p className="mt-4 text-xl font-bold text-white">
                    {previewReady ? new Intl.NumberFormat("en-US").format(quantityValue) : "—"}
                  </p>
                  <p className="text-xs font-medium text-slate-400">diamonds</p>
                  <p className="mt-4 text-2xl font-bold text-[#6DF8FB]">
                    {previewReady ? formatCoinPackagePrice(payablePrice) : "৳—"}
                  </p>
                  {discountValue != null && discountValue > 0 && (
                    <div className="mt-1 flex items-center gap-2 text-xs">
                      <span className="text-slate-500 line-through">
                        {formatCoinPackagePrice(priceValue)}
                      </span>
                      <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-2 py-0.5 font-semibold text-amber-200">
                        {discountValue}% off
                      </span>
                    </div>
                  )}
                  <span className={`mt-4 inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                    isActive
                      ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-200"
                      : "border-slate-400/20 bg-slate-400/10 text-slate-300"
                  }`}>
                    {isActive ? "Active" : "Hidden"}
                  </span>
                </div>
                <p className="mt-3 text-[10px] leading-relaxed text-slate-500">
                  The shown price reflects the configured discount.
                </p>
              </div>
            </aside>

            <div className="flex justify-end gap-2 border-t border-[#362168] pt-4 lg:col-span-5">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-xl border border-[#362168] bg-[#2A1A50] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#6DF8FB] px-5 py-2.5 text-xs font-bold text-[#130538] transition-colors hover:bg-[#8dfbfc] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {isEdit ? "Save changes" : "Create package"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function PackageCreateEditModal(props: PackageCreateEditModalProps) {
  if (!props.isOpen) return null;
  return (
    <PackageForm
      key={props.packageToEdit?._id ?? "new"}
      packageToEdit={props.packageToEdit}
      onClose={props.onClose}
      onSubmit={props.onSubmit}
    />
  );
}
