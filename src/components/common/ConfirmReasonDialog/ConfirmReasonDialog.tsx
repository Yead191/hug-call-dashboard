import React, { useState } from "react";
import { X, AlertTriangle, ShieldCheck, Ban, RotateCcw, AlertCircle, Trash2 } from "lucide-react";
import { DOCUMENT_REJECTION_PRESETS } from "@/features/shared/constants/rejection.constants";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type ConfirmActionType =
  | "ACTIVATE"
  | "SUSPEND"
  | "BAN"
  | "DELETE"
  | "APPROVE_VERIFICATION"
  | "REJECT_VERIFICATION"
  | "REQUEST_RESUBMISSION"
  | "CHANGE_COMMISSION"
  | "REASSIGN_AGENCY"
  | "CUSTOM";

export interface ConfirmReasonDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (payload: {
    reason?: string;
    durationDays?: number;
    rejectionPresetId?: string;
    newCommissionRate?: number;
    newRate?: number;
    destinationAgencyId?: string;
  }) => Promise<void> | void;
  actionType: ConfirmActionType;
  title?: string;
  description?: string;
  targetName: string;
  targetId?: string;
  entityType?: "AGENCY" | "HOST";
  currentCommissionRate?: number;
  currentRate?: number;
  availableAgencies?: Array<{ id: string; name: string; code: string }>;
  confirmButtonText?: string;
  isDestructive?: boolean;
}

const ConfirmReasonContent: React.FC<ConfirmReasonDialogProps> = ({
  onClose,
  onConfirm,
  actionType,
  title,
  description,
  targetName,
  currentCommissionRate,
  currentRate,
  availableAgencies = [],
  confirmButtonText,
  isDestructive = false,
}) => {
  const defaultTitles: Record<ConfirmActionType, string> = {
    ACTIVATE: `Activate Account: ${targetName}`,
    SUSPEND: `Suspend Account: ${targetName}`,
    BAN: `Permanently Ban Account: ${targetName}`,
    DELETE: `Permanently Delete Account: ${targetName}`,
    APPROVE_VERIFICATION: `Approve Identity Verification: ${targetName}`,
    REJECT_VERIFICATION: `Reject Identity Verification: ${targetName}`,
    REQUEST_RESUBMISSION: `Request Document Resubmission: ${targetName}`,
    CHANGE_COMMISSION: `Update Commission Rate: ${targetName}`,
    REASSIGN_AGENCY: `Reassign Creator Affiliation: ${targetName}`,
    CUSTOM: `Confirm Action: ${targetName}`,
  };

  const defaultDescriptions: Record<ConfirmActionType, string> = {
    ACTIVATE: `Restore full platform privileges and status for ${targetName}.`,
    SUSPEND: `Temporarily restrict platform access and live streaming for ${targetName}.`,
    BAN: `Permanently revoke account access and disable all payout workflows.`,
    DELETE: `Permanently delete ${targetName}'s account. All user balances, records, and history will be completely removed. This action cannot be reversed.`,
    APPROVE_VERIFICATION: `Confirm valid government identification and approve verified status badge.`,
    REJECT_VERIFICATION: `Reject submitted identity proof with specified reason.`,
    REQUEST_RESUBMISSION: `Notify user to upload a clearer valid official document.`,
    CHANGE_COMMISSION: `Update the platform revenue split for this organization.`,
    REASSIGN_AGENCY: `Transfer creator contract to a new organization or individual.`,
    CUSTOM: `Please confirm to proceed with this operation.`,
  };

  const effectiveTitle = title || defaultTitles[actionType] || `Confirm: ${targetName}`;
  const effectiveDescription = description || defaultDescriptions[actionType] || "";
  const effectiveRate = currentRate ?? currentCommissionRate ?? 10;

  const [reason, setReason] = useState("");
  const [durationDays, setDurationDays] = useState<number>(7);
  const [rejectionPresetId, setRejectionPresetId] = useState<string>("blurry");
  const [newCommissionRate, setNewCommissionRate] = useState<number>(effectiveRate);
  const [destinationAgencyId, setDestinationAgencyId] = useState<string>(
    availableAgencies[0]?.id ?? ""
  );
  const [typeConfirmText, setTypeConfirmText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isBanAction = actionType === "BAN";
  const isDeleteAction = actionType === "DELETE";
  const isSuspendAction = actionType === "SUSPEND";
  const isRejectAction = actionType === "REJECT_VERIFICATION";
  const isResubmissionAction = actionType === "REQUEST_RESUBMISSION";
  const isCommissionAction = actionType === "CHANGE_COMMISSION";
  const isReassignAction = actionType === "REASSIGN_AGENCY";

  const handlePresetChange = (presetId: string) => {
    setRejectionPresetId(presetId);
    const preset = DOCUMENT_REJECTION_PRESETS.find((p) => p.id === presetId);
    if (preset && presetId !== "other") {
      setReason(preset.defaultNote);
    } else {
      setReason("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validate type-to-confirm for Ban & Delete
    if (isBanAction && typeConfirmText.trim().toUpperCase() !== "BAN") {
      setError("Please type 'BAN' to confirm this permanent action.");
      return;
    }

    if (isDeleteAction && typeConfirmText.trim().toUpperCase() !== "DELETE") {
      setError("Please type 'DELETE' to confirm permanent deletion.");
      return;
    }

    // Validate required reason
    if (
      (isSuspendAction || isBanAction || isDeleteAction || isRejectAction || isResubmissionAction) &&
      !reason.trim()
    ) {
      setError("Please provide a reason or note for this administrative action.");
      return;
    }

    // Validate commission rate
    if (isCommissionAction && (newCommissionRate < 0 || newCommissionRate > 100)) {
      setError("Commission rate must be between 0% and 100%.");
      return;
    }

    try {
      setIsSubmitting(true);
      await onConfirm({
        reason: reason.trim(),
        durationDays: isSuspendAction ? durationDays : undefined,
        rejectionPresetId: isRejectAction ? rejectionPresetId : undefined,
        newCommissionRate: isCommissionAction ? newCommissionRate : undefined,
        newRate: isCommissionAction ? newCommissionRate : undefined,
        destinationAgencyId: isReassignAction ? destinationAgencyId : undefined,
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Action failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getActionIcon = () => {
    if (isDeleteAction) return <Trash2 className="w-5 h-5 text-rose-400" />;
    if (isBanAction) return <Ban className="w-5 h-5 text-rose-400" />;
    if (isSuspendAction) return <AlertTriangle className="w-5 h-5 text-orange-400" />;
    if (isRejectAction) return <AlertCircle className="w-5 h-5 text-rose-400" />;
    if (isResubmissionAction) return <RotateCcw className="w-5 h-5 text-purple-400" />;
    return <ShieldCheck className="w-5 h-5 text-[#6DF8FB]" />;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-[#0c0326]/80 backdrop-blur-sm" onClick={onClose} />

      {/* Dialog Modal */}
      <div className="relative w-full max-w-lg rounded-3xl bg-[#1F1142] border border-[#362168] shadow-2xl p-6 sm:p-7 space-y-5 z-10">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#362168] pb-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                isDestructive || isBanAction || isRejectAction
                  ? "bg-rose-600/20 border-rose-500/30"
                  : isSuspendAction
                  ? "bg-orange-600/20 border-orange-500/30"
                  : "bg-[#6DF8FB]/15 border-[#6DF8FB]/30"
              }`}
            >
              {getActionIcon()}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">{effectiveTitle}</h3>
              <p className="text-xs text-slate-400">{targetName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#2A1A50] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">{effectiveDescription}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Reject Preset Selector */}
          {isRejectAction && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Preset Rejection Reason</label>
              <Select value={rejectionPresetId} onValueChange={handlePresetChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select preset" />
                </SelectTrigger>
                <SelectContent>
                  {DOCUMENT_REJECTION_PRESETS.map((preset) => (
                    <SelectItem key={preset.id} value={preset.id}>
                      {preset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Suspend Duration Selector */}
          {isSuspendAction && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Suspension Duration</label>
              <Select
                value={String(durationDays)}
                onValueChange={(val) => setDurationDays(Number(val))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 Days Temporary Suspension</SelectItem>
                  <SelectItem value="7">7 Days Suspension</SelectItem>
                  <SelectItem value="14">14 Days Suspension</SelectItem>
                  <SelectItem value="30">30 Days Suspension</SelectItem>
                  <SelectItem value="0">Indefinite (Until Manually Lifted)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Agency Reassignment Picker */}
          {isReassignAction && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Destination Agency</label>
              <Select value={destinationAgencyId} onValueChange={setDestinationAgencyId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Agency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="INDIVIDUAL_DETACH">Detach to Individual (No Agency)</SelectItem>
                  {availableAgencies.map((agn) => (
                    <SelectItem key={agn.id} value={agn.id}>
                      {agn.name} ({agn.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Commission Rate Input */}
          {isCommissionAction && (
            <div className="p-3.5 rounded-2xl bg-[#130538] border border-[#362168] space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-400">Current Commission:</span>
                <span className="text-slate-200">{currentCommissionRate ?? 0}%</span>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">New Commission Rate (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={newCommissionRate}
                  onChange={(e) => setNewCommissionRate(parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2 text-sm bg-[#1F1142] border border-[#362168] rounded-xl text-white focus:outline-none focus:border-[#6DF8FB]"
                />
              </div>
            </div>
          )}

          {/* Reason / Notes Textarea */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">
              Reason / Audit Notes{" "}
              {(isSuspendAction || isBanAction || isRejectAction || isResubmissionAction) && (
                <span className="text-rose-400">*</span>
              )}
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provide a detailed administrative reason for the audit trail..."
              className="w-full px-3.5 py-2 text-xs bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
            />
          </div>

          {/* Type-to-Confirm for Permanent Ban */}
          {isBanAction && (
            <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-2">
              <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                Permanent Account Sanction
              </div>
              <p className="text-[11px] text-rose-200/80">
                Type <span className="font-bold text-white font-mono">BAN</span> below to confirm permanent revocation of platform access.
              </p>
              <input
                type="text"
                value={typeConfirmText}
                onChange={(e) => setTypeConfirmText(e.target.value)}
                placeholder="Type BAN to proceed"
                className="w-full px-3 py-1.5 text-xs bg-[#130538] border border-rose-500/40 rounded-xl text-white font-bold tracking-wider focus:outline-none focus:border-rose-400"
              />
            </div>
          )}

          {/* Type-to-Confirm for Permanent Delete */}
          {isDeleteAction && (
            <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-2">
              <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                <Trash2 className="w-4 h-4 text-rose-400 shrink-0" />
                Permanent Account Deletion
              </div>
              <p className="text-[11px] text-rose-200/80">
                Type <span className="font-bold text-white font-mono">DELETE</span> below to confirm permanent deletion of this account and all data.
              </p>
              <input
                type="text"
                value={typeConfirmText}
                onChange={(e) => setTypeConfirmText(e.target.value)}
                placeholder="Type DELETE to proceed"
                className="w-full px-3 py-1.5 text-xs bg-[#130538] border border-rose-500/40 rounded-xl text-white font-bold tracking-wider focus:outline-none focus:border-rose-400"
              />
            </div>
          )}

          {error && <p className="text-xs text-rose-400">{error}</p>}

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
              disabled={
                isSubmitting ||
                (isBanAction && typeConfirmText.trim().toUpperCase() !== "BAN") ||
                (isDeleteAction && typeConfirmText.trim().toUpperCase() !== "DELETE")
              }
              className={`px-5 py-2 text-xs font-bold rounded-full transition-all cursor-pointer disabled:opacity-50 ${
                isDestructive || isBanAction || isDeleteAction || isRejectAction
                  ? "bg-rose-600 hover:bg-rose-500 text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]"
                  : "bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 text-[#130538] shadow-[0_0_12px_rgba(109,248,251,0.3)]"
              }`}
            >
              {isSubmitting ? "Processing..." : confirmButtonText || "Confirm Action"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const ConfirmReasonDialog: React.FC<ConfirmReasonDialogProps> = (props) => {
  if (!props.isOpen) return null;
  return <ConfirmReasonContent key={`${props.actionType}-${props.targetName}`} {...props} />;
};

export default ConfirmReasonDialog;
