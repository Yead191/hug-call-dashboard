import React, { useState } from "react";
import { X, ShieldAlert, ImageOff, FileX, LogOut, Shield, AlertTriangle } from "lucide-react";
import { UserEntity, UserRiskTier, UserModerationPayload } from "../types/user.types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface UserModerationModalProps {
  isOpen: boolean;
  user: UserEntity;
  onClose: () => void;
  onSubmit: (payload: UserModerationPayload) => Promise<void> | void;
}

export const UserModerationModal: React.FC<UserModerationModalProps> = ({
  isOpen,
  user,
  onClose,
  onSubmit,
}) => {
  const [riskTier, setRiskTier] = useState<UserRiskTier>(user.riskTier || "NORMAL");
  const [internalNotes, setInternalNotes] = useState(user.internalNotes || "");
  const [resetAvatar, setResetAvatar] = useState(false);
  const [clearBio, setClearBio] = useState(false);
  const [forceLogout, setForceLogout] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await onSubmit({
        riskTier,
        internalNotes: internalNotes.trim(),
        resetAvatar,
        clearBio,
        forceLogout,
      });
      onClose();
    } catch {
      // Handled in parent
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-[#0c0326]/80 backdrop-blur-sm" onClick={onClose} />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg rounded-3xl bg-[#1F1142] border border-[#362168] shadow-2xl p-6 sm:p-7 space-y-5 z-10 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#362168] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5 text-[#6DF8FB]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Trust, Safety & Moderation</h3>
              <p className="text-xs text-slate-400">
                {user.fullName} • <span className="font-mono text-[#6DF8FB]">{user.userCode}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#2A1A50] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Risk Tier Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Account Risk Classification</label>
            <Select
              value={riskTier}
              onValueChange={(val) => setRiskTier(val as UserRiskTier)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Risk Tier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NORMAL">Normal Account (Standard Monitoring)</SelectItem>
                <SelectItem value="MONITORED">Monitored Account (Under Observation)</SelectItem>
                <SelectItem value="HIGH_RISK">High Risk (Severe Flags / Fraud Watch)</SelectItem>
                <SelectItem value="VIP">VIP Whale Patron (High Value Whitelist)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-[11px] text-slate-400">
              Classification controls fraud engine sensitivity and priority queueing.
            </p>
          </div>

          {/* Corrective Content Actions */}
          <div className="space-y-2 pt-2 border-t border-[#362168]">
            <span className="text-xs font-bold text-slate-300 block">
              Enforcement & Corrective Actions
            </span>

            {/* Reset Inappropriate Avatar */}
            <label className="flex items-start gap-3 p-3 rounded-2xl bg-[#130538] border border-[#362168] hover:border-[#6DF8FB]/40 transition-colors cursor-pointer">
              <input
                type="checkbox"
                checked={resetAvatar}
                onChange={(e) => setResetAvatar(e.target.checked)}
                className="mt-0.5 rounded border-[#362168] text-[#6DF8FB] focus:ring-0 cursor-pointer"
              />
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <ImageOff className="w-3.5 h-3.5 text-orange-400" />
                  Reset Inappropriate Profile Avatar
                </div>
                <div className="text-[11px] text-slate-400">
                  Replaces offensive or non-compliant avatar with default neutral placeholder and logs a safety strike.
                </div>
              </div>
            </label>

            {/* Clear Bio */}
            <label className="flex items-start gap-3 p-3 rounded-2xl bg-[#130538] border border-[#362168] hover:border-[#6DF8FB]/40 transition-colors cursor-pointer">
              <input
                type="checkbox"
                checked={clearBio}
                onChange={(e) => setClearBio(e.target.checked)}
                className="mt-0.5 rounded border-[#362168] text-[#6DF8FB] focus:ring-0 cursor-pointer"
              />
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <FileX className="w-3.5 h-3.5 text-orange-400" />
                  Wipe Flagged Profile Bio
                </div>
                <div className="text-[11px] text-slate-400">
                  Clears malicious, abusive, or external solicitation text from the user&apos;s public profile bio.
                </div>
              </div>
            </label>

            {/* Force Logout */}
            <label className="flex items-start gap-3 p-3 rounded-2xl bg-[#130538] border border-[#362168] hover:border-[#6DF8FB]/40 transition-colors cursor-pointer">
              <input
                type="checkbox"
                checked={forceLogout}
                onChange={(e) => setForceLogout(e.target.checked)}
                className="mt-0.5 rounded border-[#362168] text-[#6DF8FB] focus:ring-0 cursor-pointer"
              />
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <LogOut className="w-3.5 h-3.5 text-rose-400" />
                  Force Invalidate All Device Sessions
                </div>
                <div className="text-[11px] text-slate-400">
                  Immediately revokes active auth tokens across all iOS, Android, and web app clients.
                </div>
              </div>
            </label>
          </div>

          {/* Internal Staff Notes */}
          <div className="space-y-1.5 pt-2 border-t border-[#362168]">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#6DF8FB]" />
              Internal Administrative Notes (Private)
            </label>
            <textarea
              rows={3}
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              placeholder="Private notes for compliance, trust & safety team members..."
              className="w-full px-3 py-2 text-xs bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
            />
            <p className="text-[10px] text-slate-400 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3 text-slate-500 shrink-0" />
              Visible only to authenticated dashboard administrators and compliance staff.
            </p>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#362168]">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-[#2A1A50] hover:bg-[#362168] rounded-full transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 text-[#130538] rounded-full shadow-[0_0_12px_rgba(109,248,251,0.3)] transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : "Save Moderation Settings"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
