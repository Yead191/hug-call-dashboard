import React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  isLoading?: boolean;
  icon?: React.ElementType;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm Action",
  cancelLabel = "Cancel",
  isDestructive = false,
  isLoading = false,
  icon: Icon = AlertTriangle,
}) => {
  const handleConfirm = async () => {
    if (isLoading) return;
    await onConfirm();
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && !isLoading && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm animate-in fade-in-0" />
        <Dialog.Content className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border border-[#362168] bg-[#1F1142] p-6 shadow-2xl rounded-2xl duration-200">
          <div className="flex items-start gap-4">
            <div
              className={cn(
                "p-3 rounded-full shrink-0 border",
                isDestructive
                  ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                  : "bg-[#6DF8FB]/10 text-[#6DF8FB] border-[#6DF8FB]/20"
              )}
            >
              <Icon className="w-6 h-6" />
            </div>

            <div className="flex-1 space-y-1">
              <Dialog.Title className="text-lg font-bold text-white tracking-tight">
                {title}
              </Dialog.Title>
              <Dialog.Description className="text-sm text-slate-300 leading-relaxed">
                {description}
              </Dialog.Description>
            </div>

            <Dialog.Close
              disabled={isLoading}
              className="text-slate-400 hover:text-white rounded-lg p-1 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </Dialog.Close>
          </div>

          <div className="flex items-center justify-end gap-3 mt-4 pt-4 border-t border-[#362168]">
            <button
              type="button"
              disabled={isLoading}
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#2A1A50] hover:bg-[#362168] text-slate-300 hover:text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={handleConfirm}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-md cursor-pointer disabled:opacity-60",
                isDestructive
                  ? "bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30"
                  : "bg-[#6DF8FB] hover:bg-[#56dbe0] text-[#0A0A1E] shadow-[#6DF8FB]/20"
              )}
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {confirmLabel}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default ConfirmDialog;
