import React, { useState } from "react";
import { X, KeyRound, Sparkles, Copy, Check, Eye, EyeOff } from "lucide-react";
import { AdminEntity } from "../types/admin.types";

interface AdminResetPasswordDialogProps {
  isOpen: boolean;
  onClose: () => void;
  admin: AdminEntity | null;
  onConfirm: (adminId: string, newPassword: string) => void;
}

const AdminResetPasswordContent: React.FC<{
  admin: AdminEntity;
  onClose: () => void;
  onConfirm: (adminId: string, newPassword: string) => void;
}> = ({ admin, onClose, onConfirm }) => {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const generateRandomPassword = () => {
    const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789!@#$%";
    let gen = "";
    for (let i = 0; i < 14; i++) {
      gen += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(gen);
    setShowPassword(true);
    setError("");
  };

  const handleCopy = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    onConfirm(admin.id, password);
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
            <div className="w-10 h-10 rounded-xl bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Reset Admin Credentials</h3>
              <p className="text-xs text-slate-400">{admin.fullName} ({admin.email})</p>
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

        <p className="text-xs text-slate-300 leading-relaxed">
          Set a new temporary password for this administrator. Their active sessions will be terminated, and they will be prompted to change their password on next sign-in.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300">New Password</label>
              <button
                type="button"
                onClick={generateRandomPassword}
                className="inline-flex items-center gap-1 text-xs text-[#6DF8FB] hover:underline font-bold"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Generate
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder="Enter or generate temporary password"
                className="w-full pl-3.5 pr-20 py-2.5 text-sm bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!password}
                  className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30"
                  title="Copy password"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1.5 text-slate-400 hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
            {error && <p className="text-xs text-red-400">{error}</p>}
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
              className="px-5 py-2 text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full transition-all cursor-pointer"
            >
              Reset Credentials
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const AdminResetPasswordDialog: React.FC<AdminResetPasswordDialogProps> = ({
  isOpen,
  onClose,
  admin,
  onConfirm,
}) => {
  if (!isOpen || !admin) return null;

  return (
    <AdminResetPasswordContent
      key={admin.id}
      admin={admin}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
};
