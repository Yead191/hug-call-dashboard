import { useState } from "react";
import type { FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Loader2, Smartphone, X } from "lucide-react";
import { normalizeApiError } from "@/api/apiError";
import type { PaymentMethod, PaymentMethodInput } from "@/api/paymentMethodsApi";
import { isValidPaymentPhoneNumber } from "../utils/paymentMethodValidation";

interface PaymentMethodEditorDialogProps {
  open: boolean;
  method: PaymentMethod | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (input: PaymentMethodInput) => Promise<void>;
}

export function PaymentMethodEditorDialog({
  open,
  method,
  isSaving,
  onClose,
  onSubmit,
}: PaymentMethodEditorDialogProps) {
  const [name, setName] = useState(method?.name ?? "");
  const [label, setLabel] = useState(method?.label ?? "");
  const [phoneNumber, setPhoneNumber] = useState(method?.phoneNumber ?? "");
  const [isActive, setIsActive] = useState(method?.isActive ?? true);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ label?: string; phoneNumber?: string }>({});

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: typeof fieldErrors = {};
    const normalizedName = name.trim().toLowerCase();
    const normalizedLabel = label.trim();
    const normalizedPhone = phoneNumber.trim();

    if (!normalizedLabel) nextErrors.label = "Enter the customer-facing label.";
    if (!isValidPaymentPhoneNumber(normalizedPhone)) {
      nextErrors.phoneNumber = "Use 10–15 digits; a leading + is allowed.";
    }
    if (!normalizedName) {
      setFormError("Enter a method name.");
      setFieldErrors(nextErrors);
      return;
    }
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setFormError("");
      return;
    }

    setFieldErrors({});
    setFormError("");
    try {
      await onSubmit({
        name: normalizedName,
        label: normalizedLabel,
        phoneNumber: normalizedPhone,
        isActive,
      });
    } catch (error) {
      setFormError(normalizeApiError(error).message);
    }
  };

  const inputClass =
    "h-11 w-full rounded-xl border border-[#362168] bg-[#130538] px-3.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#6DF8FB]/60 aria-[invalid=true]:border-rose-400/60";

  return (
    <Dialog.Root open={open} onOpenChange={(nextOpen) => !nextOpen && !isSaving && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[70] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-[#362168] bg-[#1F1142] p-5 shadow-2xl sm:p-7">
          <div className="flex items-start justify-between gap-4 border-b border-[#362168] pb-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-[#6DF8FB]/20 bg-[#6DF8FB]/10 text-[#6DF8FB]">
                <Smartphone className="h-4 w-4" />
              </span>
              <div>
                <Dialog.Title className="text-base font-bold text-white">
                  {method ? "Edit payment method" : "Add payment method"}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs text-slate-400">
                  Configure the receiving number customers will see.
                </Dialog.Description>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              aria-label="Close payment method dialog"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-[#2A1A50] hover:text-white disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Method name</span>
              <input
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setFormError("");
                }}
                autoCapitalize="none"
                autoComplete="off"
                className={inputClass}
                placeholder="bkash"
                required
              />
              <span className="block text-[10px] text-slate-500">
                Unique identifier; saved in lowercase.
              </span>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Customer-facing label</span>
              <input
                value={label}
                onChange={(event) => {
                  setLabel(event.target.value);
                  setFieldErrors((current) => ({ ...current, label: undefined }));
                }}
                className={inputClass}
                placeholder="bKash Personal"
                aria-invalid={Boolean(fieldErrors.label)}
                required
              />
              {fieldErrors.label && (
                <span className="block text-[11px] text-rose-300">{fieldErrors.label}</span>
              )}
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Receiving phone number</span>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(event) => {
                  setPhoneNumber(event.target.value);
                  setFieldErrors((current) => ({ ...current, phoneNumber: undefined }));
                }}
                className={inputClass}
                placeholder="01712345678"
                maxLength={16}
                aria-invalid={Boolean(fieldErrors.phoneNumber)}
                required
              />
              {fieldErrors.phoneNumber && (
                <span className="block text-[11px] text-rose-300">
                  {fieldErrors.phoneNumber}
                </span>
              )}
            </label>

            <div className="flex items-center justify-between rounded-xl border border-[#362168] bg-[#130538]/70 px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-white">Available for new payments</p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Inactive methods remain visible here but are hidden from customers.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isActive}
                aria-label="Payment method active"
                onClick={() => setIsActive((active) => !active)}
                className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                  isActive ? "bg-emerald-500" : "bg-slate-600"
                }`}
              >
                <span
                  className={`h-5 w-5 rounded-full bg-white transition-transform ${
                    isActive ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {formError && (
              <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-3 py-2 text-xs text-rose-200">
                {formError}
              </p>
            )}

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
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#6DF8FB] px-5 py-2.5 text-xs font-bold text-[#130538] hover:bg-[#8dfbfc] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {method ? "Save changes" : "Add method"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
