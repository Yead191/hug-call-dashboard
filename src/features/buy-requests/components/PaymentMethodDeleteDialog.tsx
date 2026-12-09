import * as Dialog from "@radix-ui/react-dialog";
import { EyeOff, Loader2, Trash2, X } from "lucide-react";
import type { PaymentMethod } from "@/api/paymentMethodsApi";

interface PaymentMethodDeleteDialogProps {
  method: PaymentMethod | null;
  isLoading: boolean;
  error?: string;
  onClose: () => void;
  onDelete: () => void;
  onDeactivate: () => void;
}

export function PaymentMethodDeleteDialog({
  method,
  isLoading,
  error,
  onClose,
  onDelete,
  onDeactivate,
}: PaymentMethodDeleteDialogProps) {
  return (
    <Dialog.Root
      open={Boolean(method)}
      onOpenChange={(open) => !open && !isLoading && onClose()}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[80] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-2xl">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-rose-400/20 bg-rose-400/10 text-rose-200">
                <Trash2 className="h-5 w-5" />
              </span>
              <div>
                <Dialog.Title className="text-base font-bold text-white">
                  Remove payment method?
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs leading-relaxed text-slate-400">
                  {method
                    ? `${method.label} · ${method.phoneNumber}`
                    : "This removes the receiving number."}{" "}
                  If it has payment history, the server will reject deletion; deactivate it instead.
                </Dialog.Description>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              aria-label="Close payment method delete dialog"
              className="rounded-lg p-1 text-slate-400 hover:text-white disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-3 py-2 text-xs text-amber-100">
              {error} Choose “Deactivate instead” to preserve payment history.
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-2 border-t border-[#362168] pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="rounded-lg border border-[#362168] bg-[#2A1A50] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onDeactivate}
              disabled={isLoading || !method?.isActive}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-400/25 bg-amber-400/10 px-4 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-400/15 disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <EyeOff className="h-3.5 w-3.5" />}
              Deactivate instead
            </button>
            <button
              type="button"
              onClick={onDelete}
              disabled={isLoading || !method}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              Delete
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
