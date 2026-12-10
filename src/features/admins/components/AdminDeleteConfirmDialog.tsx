import { useState } from "react";
import { LoaderCircle, Trash2 } from "lucide-react";
import { normalizeApiError } from "@/api/apiError";
import type { AdminEntity } from "../types/admin.types";
import { ConfirmShell } from "./AdminStatusChangeDialog";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  admin: AdminEntity | null;
  onConfirm: (id: string) => Promise<void>;
}

export function AdminDeleteConfirmDialog({ isOpen, onClose, admin, onConfirm }: Props) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  if (!isOpen || !admin) return null;

  const remove = async () => {
    setSaving(true);
    setError("");
    try {
      await onConfirm(admin._id);
      onClose();
    } catch (cause) {
      setError(normalizeApiError(cause).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ConfirmShell title="Delete sub admin" onClose={onClose} saving={saving}>
      <div className="space-y-4">
        <p className="text-sm leading-relaxed text-slate-300">
          Delete <span className="font-semibold text-white">{admin.name}</span>? This cannot be undone.
        </p>
        <div className="rounded-xl border border-amber-300/15 bg-amber-300/[0.06] p-3 text-xs leading-relaxed text-amber-100/80">
          Their open support tickets will be returned to the queue.
        </div>
        {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
      </div>
      <div className="mt-5 flex justify-end gap-2 border-t border-[#362168] pt-4">
        <button type="button" onClick={onClose} disabled={saving} className="rounded-xl border border-[#493274] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5 disabled:opacity-50">Cancel</button>
        <button type="button" onClick={() => void remove()} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-rose-400 px-4 py-2.5 text-xs font-bold text-[#200414] hover:bg-rose-300 disabled:opacity-50">
          {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
          {saving ? "Deleting…" : "Delete account"}
        </button>
      </div>
    </ConfirmShell>
  );
}
