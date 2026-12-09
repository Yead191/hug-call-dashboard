import * as Dialog from "@radix-ui/react-dialog";
import { EyeOff, Loader2, Trash2, X } from "lucide-react";
import type { CoinPackage } from "../types/diamondPackage.types";

interface PackageDeleteDialogProps {
  packageToDelete: CoinPackage | null;
  isLoading: boolean;
  onClose: () => void;
  onDelete: () => Promise<void>;
  onHide: () => Promise<void>;
}

export function PackageDeleteDialog({
  packageToDelete,
  isLoading,
  onClose,
  onDelete,
  onHide,
}: PackageDeleteDialogProps) {
  return (
    <Dialog.Root
      open={Boolean(packageToDelete)}
      onOpenChange={(open) => !open && !isLoading && onClose()}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[60] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-2xl">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-rose-400/20 bg-rose-400/10 text-rose-200">
                <Trash2 className="h-5 w-5" />
              </span>
              <div>
                <Dialog.Title className="text-base font-bold text-white">
                  Delete diamond package?
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs leading-relaxed text-slate-400">
                  {packageToDelete
                    ? `${new Intl.NumberFormat("en-US").format(packageToDelete.quantity)} diamonds · ${packageToDelete._id.slice(-8)}`
                    : "Choose whether to permanently delete or hide this package."}
                  {" "}This removes the package for good. Hide it instead?
                </Dialog.Description>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              aria-label="Close delete package dialog"
              className="rounded-lg p-1 text-slate-400 hover:text-white disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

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
              onClick={() => void onHide()}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-400/25 bg-amber-400/10 px-4 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-400/15 disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <EyeOff className="h-3.5 w-3.5" />}
              Hide instead
            </button>
            <button
              type="button"
              onClick={() => void onDelete()}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              Delete for good
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
