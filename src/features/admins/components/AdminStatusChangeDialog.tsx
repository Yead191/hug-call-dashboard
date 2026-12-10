import { useState } from "react";
import type { ReactNode } from "react";
import { LoaderCircle, ShieldAlert, X } from "lucide-react";
import { normalizeApiError } from "@/api/apiError";
import type { AdminEntity } from "../types/admin.types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  admin: AdminEntity | null;
  onConfirm: (id: string, status: AdminEntity["status"], reason?: string) => Promise<void>;
}

export function AdminStatusChangeDialog({ isOpen, onClose, admin, onConfirm }: Props) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  if (!isOpen || !admin) return null;

  const isBlocking = admin.status === "active";
  const submit = async () => {
    if (isBlocking && reason.length > 500) {
      setError("Reason must be 500 characters or fewer.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onConfirm(admin._id, isBlocking ? "blocked" : "active", reason.trim() || undefined);
      setReason("");
      onClose();
    } catch (cause) {
      setError(normalizeApiError(cause).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ConfirmShell
      title={isBlocking ? "Block sub admin" : "Unblock sub admin"}
      onClose={onClose}
      saving={saving}
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-amber-300/15 bg-amber-300/[0.06] p-3.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" />
          <p className="text-xs leading-relaxed text-slate-300">
            {isBlocking
              ? <><span className="font-semibold text-white">{admin.name}</span> will lose access immediately and will not be able to sign in.</>
              : <><span className="font-semibold text-white">{admin.name}</span> will be able to sign in and use their assigned pages again.</>}
          </p>
        </div>
        {isBlocking && (
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-300">Reason <span className="font-normal text-slate-500">(optional)</span></span>
            <textarea
              rows={3}
              maxLength={500}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Add a short reason for the block"
              className="w-full resize-y rounded-xl border border-[#362168] bg-[#100526] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50"
            />
            <span className="block text-right text-[10px] text-slate-500">{reason.length}/500</span>
          </label>
        )}
        {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
      </div>
      <div className="mt-5 flex justify-end gap-2 border-t border-[#362168] pt-4">
        <button type="button" onClick={onClose} disabled={saving} className="rounded-xl border border-[#493274] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5 disabled:opacity-50">Cancel</button>
        <button type="button" onClick={() => void submit()} disabled={saving} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold disabled:opacity-50 ${isBlocking ? "bg-rose-400 text-[#200414] hover:bg-rose-300" : "bg-cyan-300 text-[#130538] hover:bg-cyan-200"}`}>
          {saving && <LoaderCircle className="h-4 w-4 animate-spin" />}
          {saving ? "Updating…" : isBlocking ? "Block account" : "Unblock account"}
        </button>
      </div>
    </ConfirmShell>
  );
}

export function ConfirmShell({
  title,
  onClose,
  saving,
  children,
}: {
  title: string;
  onClose: () => void;
  saving: boolean;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" aria-label="Close dialog" disabled={saving} onClick={onClose} className="absolute inset-0 bg-[#09021c]/80 backdrop-blur-sm" />
      <section role="dialog" aria-modal="true" className="relative w-full max-w-md rounded-2xl border border-[#493274] bg-[#1b0b3b] p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-[#362168] pb-3">
          <h2 className="text-sm font-bold text-white">{title}</h2>
          <button type="button" aria-label="Close dialog" disabled={saving} onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"><X className="h-4 w-4" /></button>
        </div>
        {children}
      </section>
    </div>
  );
}
