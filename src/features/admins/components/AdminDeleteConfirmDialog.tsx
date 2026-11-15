import React from "react";
import { X, Trash2, AlertTriangle } from "lucide-react";
import { AdminEntity } from "../types/admin.types";

interface AdminDeleteConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  admin: AdminEntity | null;
  onConfirm: (adminId: string) => void;
}

export const AdminDeleteConfirmDialog: React.FC<AdminDeleteConfirmDialogProps> = ({
  isOpen,
  onClose,
  admin,
  onConfirm,
}) => {
  if (!isOpen || !admin) return null;

  const isProtected = admin.id === "adm-01";

  const handleConfirm = () => {
    if (isProtected) return;
    onConfirm(admin.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#0c0326]/80 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md rounded-3xl bg-[#1F1142] border border-[#362168] shadow-2xl p-6 space-y-5 z-10">
        <div className="flex items-center justify-between border-b border-[#362168] pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-400">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Delete Administrator</h3>
              <p className="text-xs text-slate-400">{admin.fullName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#2A1A50]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isProtected ? (
          <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300 space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-red-200">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              Action Blocked
            </div>
            <p>
              The Primary Super Administrator account cannot be deleted under any circumstances.
            </p>
          </div>
        ) : (
          <div className="space-y-3 text-xs text-slate-300">
            <p>
              Are you sure you want to permanently revoke privileges and delete administrator account{" "}
              <span className="font-bold text-white">{admin.fullName}</span> (
              <span className="text-[#6DF8FB]">{admin.email}</span>)?
            </p>
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300">
              This will revoke all assigned permissions and terminate any active sessions immediately. This action cannot be undone.
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#362168]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-[#2A1A50] hover:bg-[#362168] rounded-full"
          >
            Cancel
          </button>
          {!isProtected && (
            <button
              type="button"
              onClick={handleConfirm}
              className="px-5 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-500 rounded-full transition-all cursor-pointer shadow-[0_0_12px_rgba(239,68,68,0.4)]"
            >
              Permanently Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
