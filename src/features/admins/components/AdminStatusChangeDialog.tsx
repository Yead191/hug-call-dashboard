import React, { useState } from "react";
import { X, UserCheck, AlertTriangle } from "lucide-react";
import { AdminEntity, AdminStatus } from "../types/admin.types";

interface AdminStatusChangeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  admin: AdminEntity | null;
  onConfirm: (adminId: string, status: AdminStatus, reason?: string) => void;
}

const AdminStatusContent: React.FC<{
  admin: AdminEntity;
  onClose: () => void;
  onConfirm: (adminId: string, status: AdminStatus, reason?: string) => void;
}> = ({ admin, onClose, onConfirm }) => {
  const [selectedStatus, setSelectedStatus] = useState<AdminStatus>(admin.status);
  const [reason, setReason] = useState("");
  const isProtected = admin.id === "adm-01";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isProtected && selectedStatus !== "ACTIVE") return;
    onConfirm(admin.id, selectedStatus, reason);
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
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-[#6DF8FB]">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Update Admin Status</h3>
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

        {isProtected && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-300">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p>
              This is the Primary Super Administrator. Status cannot be modified to Inactive or Suspended.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300">Account Status</label>
            <div className="grid grid-cols-3 gap-2">
              {(["ACTIVE", "INACTIVE", "SUSPENDED"] as AdminStatus[]).map((status) => {
                const isSelected = selectedStatus === status;
                return (
                  <button
                    key={status}
                    type="button"
                    disabled={isProtected && status !== "ACTIVE"}
                    onClick={() => setSelectedStatus(status)}
                    className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all ${
                      isSelected
                        ? status === "ACTIVE"
                          ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                          : status === "SUSPENDED"
                          ? "bg-red-500/20 border-red-500 text-red-300 shadow-[0_0_10px_rgba(239,68,68,0.3)]"
                          : "bg-slate-500/20 border-slate-400 text-slate-200"
                        : "bg-[#130538] border-[#362168] text-slate-400 hover:text-slate-200"
                    } ${isProtected && status !== "ACTIVE" ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">
              Reason / Status Audit Note <span className="text-slate-500">(Optional)</span>
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Account suspended pending investigation of suspicious live activity approval..."
              className="w-full px-3.5 py-2 text-xs bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#362168]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-[#2A1A50] hover:bg-[#362168] rounded-full"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProtected && selectedStatus !== "ACTIVE"}
              className="px-5 py-2 text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full transition-all disabled:opacity-50 cursor-pointer"
            >
              Apply Status Change
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const AdminStatusChangeDialog: React.FC<AdminStatusChangeDialogProps> = ({
  isOpen,
  onClose,
  admin,
  onConfirm,
}) => {
  if (!isOpen || !admin) return null;

  return (
    <AdminStatusContent
      key={admin.id}
      admin={admin}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
};
