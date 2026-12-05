import React, { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Loader2, ShieldBan, X } from "lucide-react";
import { toast } from "sonner";
import { useBlockGamePlayerMutation } from "@/api/gamesApi";
import { responseError } from "./shared";

export function GameBlockDialog({
  isOpen,
  userId: initialUserId,
  onClose,
}: {
  isOpen: boolean;
  userId?: string;
  onClose: () => void;
}) {
  const [userId, setUserId] = useState(initialUserId ?? "");
  const [reason, setReason] = useState("");
  const [blockPlayer, { isLoading }] = useBlockGamePlayerMutation();

  const close = () => {
    setUserId(initialUserId ?? "");
    setReason("");
    onClose();
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleanUserId = userId.trim();
    const cleanReason = reason.trim();
    if (!cleanUserId) return;
    try {
      await blockPlayer({ userId: cleanUserId, ...(cleanReason ? { reason: cleanReason } : {}) }).unwrap();
      toast.success("Player blocked from games.");
      close();
    } catch (error) {
      toast.error(responseError(error).message);
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && !isLoading && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[60] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-2xl">
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-300"><ShieldBan className="h-5 w-5" /></span>
              <div>
                <Dialog.Title className="text-base font-bold text-white">Block player from games</Dialog.Title>
                <Dialog.Description className="mt-1 text-xs text-slate-400">This prevents new game bets across all games. Existing stakes still settle.</Dialog.Description>
              </div>
            </div>
            <Dialog.Close disabled={isLoading} className="rounded-lg p-1 text-slate-400 hover:text-white disabled:opacity-40" aria-label="Close block dialog"><X className="h-4 w-4" /></Dialog.Close>
          </div>
          <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Player ID</span>
              <input value={userId} onChange={(event) => setUserId(event.target.value)} readOnly={Boolean(initialUserId)} required maxLength={100} className="w-full rounded-xl border border-[#362168] bg-[#130538] px-3 py-2.5 text-sm text-white outline-none focus:border-[#6DF8FB]/60 read-only:text-slate-400" placeholder="Enter the platform user ID" />
              {!initialUserId && <span className="text-[10px] text-slate-500">The current user picker is not available in this app; enter the exact platform user ID.</span>}
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Reason <span className="font-normal text-slate-500">(optional, max 500 characters)</span></span>
              <textarea value={reason} onChange={(event) => setReason(event.target.value.slice(0, 500))} rows={4} maxLength={500} className="w-full resize-y rounded-xl border border-[#362168] bg-[#130538] px-3 py-2.5 text-sm text-white outline-none focus:border-[#6DF8FB]/60" placeholder="Add a brief moderation reason" />
              <span className="block text-right text-[10px] text-slate-500">{reason.length}/500</span>
            </label>
            <div className="flex justify-end gap-2 border-t border-[#362168] pt-4">
              <button type="button" disabled={isLoading} onClick={close} className="rounded-lg border border-[#362168] bg-[#2A1A50] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white disabled:opacity-50">Cancel</button>
              <button type="submit" disabled={isLoading || !userId.trim()} className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-50">
                {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Block player
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
