import React, { useState } from "react";
import { AlertTriangle, LoaderCircle, StopCircle, X } from "lucide-react";

interface EndLiveDialogProps {
  open: boolean;
  title: string;
  isLoading: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: (reason?: string) => void;
}

export const EndLiveDialog: React.FC<EndLiveDialogProps> = ({
  open,
  title,
  isLoading,
  error,
  onClose,
  onConfirm,
}) => {
  const [reason, setReason] = useState("");

  if (!open) return null;
  const closeDialog = () => {
    setReason("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close confirmation"
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={() => !isLoading && closeDialog()}
      />
      <form
        className="relative w-full max-w-md space-y-4 rounded-2xl border border-[#362168] bg-[#1F1142] p-6 shadow-2xl"
        onSubmit={(event) => {
          event.preventDefault();
          onConfirm(reason.trim() || undefined);
        }}
      >
        <div className="flex items-start gap-3">
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-white">End this live stream?</h2>
            <p className="mt-1 text-sm text-slate-300">
              “{title}” will end immediately. The host and viewers will be notified.
            </p>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={closeDialog}
            className="text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <label className="block space-y-1.5 text-xs font-semibold text-slate-300">
          Reason <span className="font-normal text-slate-500">(optional)</span>
          <textarea
            value={reason}
            onChange={(event) => event.target.value.length <= 500 && setReason(event.target.value)}
            rows={3}
            maxLength={500}
            placeholder="Add context for the host (optional)"
            className="w-full resize-none rounded-xl border border-[#362168] bg-[#130538] px-3 py-2.5 text-sm text-white outline-none focus:border-[#6DF8FB]"
            disabled={isLoading}
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-rose-300">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 border-t border-[#362168] pt-4">
          <button
            type="button"
            disabled={isLoading}
            onClick={closeDialog}
            className="rounded-lg border border-[#362168] px-4 py-2 text-sm text-slate-300 hover:bg-[#2A1A50] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-500 disabled:opacity-60"
          >
            {isLoading ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <StopCircle className="h-4 w-4" />
            )}
            End live
          </button>
        </div>
      </form>
    </div>
  );
};
