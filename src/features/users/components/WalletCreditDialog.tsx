import { useRef, useState } from "react";
import type { FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Coins, Gem, LoaderCircle, Wallet, X } from "lucide-react";
import { toast } from "sonner";
import { normalizeApiError } from "@/api/apiError";
import { useCreditUserWalletMutation } from "@/api/usersApi";

type WalletCurrency = "DIAMOND" | "COIN";

function createIdempotencyKey(): string {
  const uuid = globalThis.crypto?.randomUUID?.();
  return uuid
    ? `wallet-credit-${uuid}`
    : `wallet-credit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export function WalletCreditDialog({
  userId,
  userName,
  open,
  onClose,
}: {
  userId: string;
  userName: string;
  open: boolean;
  onClose: () => void;
}) {
  const [creditWallet, creditState] = useCreditUserWalletMutation();
  const [currency, setCurrency] = useState<WalletCurrency>("DIAMOND");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const keyRef = useRef<{ signature: string; key: string } | null>(null);

  const isSaving = creditState.isLoading;
  const parsedAmount = Number(amount);
  const validAmount =
    amount.trim() !== "" && Number.isSafeInteger(parsedAmount) && parsedAmount > 0;
  const cleanNote = note.trim();
  const validNote = cleanNote.length > 0 && cleanNote.length <= 500;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!validAmount) {
      setError("Enter a whole amount greater than zero.");
      return;
    }
    if (!validNote) {
      setError("Add an audit note (up to 500 characters).");
      return;
    }

    const signature = `${userId}|${currency}|${parsedAmount}|${cleanNote}`;
    const idempotencyKey =
      keyRef.current?.signature === signature
        ? keyRef.current.key
        : createIdempotencyKey();
    keyRef.current = { signature, key: idempotencyKey };

    try {
      const response = await creditWallet({
        userId,
        amount: parsedAmount,
        currency,
        note: cleanNote,
        idempotencyKey,
      }).unwrap();
      toast.success(
        `${currency === "DIAMOND" ? "Diamonds" : "Coins"} credited. New balance: ${response.data.balance.toLocaleString("en-US")}.`
      );
      keyRef.current = null;
      setAmount("");
      setNote("");
      setCurrency("DIAMOND");
      onClose();
    } catch (requestError) {
      const message = normalizeApiError(requestError).message;
      setError(message);
      toast.error(message);
    }
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isSaving) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[92vh] w-[calc(100%-1.5rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border border-[#362168] bg-[#1F1142] p-5 shadow-2xl sm:p-7">
          <div className="flex items-start justify-between gap-4 border-b border-[#362168] pb-4">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#6DF8FB]/20 bg-[#6DF8FB]/10 text-[#6DF8FB]">
                <Wallet className="h-4 w-4" />
              </span>
              <div>
                <Dialog.Title className="text-base font-bold text-white">Credit user wallet</Dialog.Title>
                <Dialog.Description className="mt-1 text-xs text-slate-400">
                  Add diamonds or coins to {userName}. This action is recorded in the wallet ledger.
                </Dialog.Description>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              aria-label="Close wallet credit dialog"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-[#2A1A50] hover:text-white disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-4">
            <fieldset disabled={isSaving}>
              <legend className="mb-2 text-xs font-semibold text-slate-300">Currency</legend>
              <div className="grid grid-cols-2 gap-2">
                {(["DIAMOND", "COIN"] as const).map((value) => {
                  const selected = currency === value;
                  const Icon = value === "DIAMOND" ? Gem : Coins;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setCurrency(value)}
                      className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-colors ${
                        selected
                          ? "border-[#6DF8FB]/40 bg-[#6DF8FB]/10 text-[#9dfbfc]"
                          : "border-[#362168] bg-[#130538] text-slate-400 hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {value === "DIAMOND" ? "Diamonds" : "Coins"}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Amount</span>
              <input
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                disabled={isSaving}
                className="h-11 w-full rounded-xl border border-[#362168] bg-[#130538] px-3.5 text-sm text-white outline-none focus:border-[#6DF8FB]/60 disabled:opacity-50"
                placeholder="Enter whole amount"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Reason / audit note</span>
              <textarea
                value={note}
                maxLength={500}
                rows={3}
                onChange={(event) => setNote(event.target.value)}
                disabled={isSaving}
                className="w-full resize-none rounded-xl border border-[#362168] bg-[#130538] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#6DF8FB]/60 disabled:opacity-50"
                placeholder="e.g. Support compensation"
              />
              <span className="block text-right text-[10px] text-slate-500">{note.length}/500</span>
            </label>

            {error && (
              <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-3 py-2 text-xs text-rose-200">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-[#362168] pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isSaving}
                className="rounded-xl border border-[#362168] bg-[#130538] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!validAmount || !validNote || isSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#6DF8FB] px-4 py-2.5 text-xs font-bold text-[#130538] hover:bg-[#6DF8FB]/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Wallet className="h-3.5 w-3.5" />}
                {isSaving ? "Crediting…" : `Credit ${currency === "DIAMOND" ? "diamonds" : "coins"}`}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
