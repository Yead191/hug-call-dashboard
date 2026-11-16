import React, { useState } from "react";
import { X, Coins, PlusCircle, MinusCircle, AlertTriangle, FileText, ArrowRight } from "lucide-react";
import {
  UserEntity,
  AdjustDiamondsPayload,
  DiamondAdjustmentCategory,
} from "../types/user.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AdjustDiamondsModalProps {
  isOpen: boolean;
  user: UserEntity;
  onClose: () => void;
  onSubmit: (payload: AdjustDiamondsPayload) => Promise<void> | void;
}

export const AdjustDiamondsModal: React.FC<AdjustDiamondsModalProps> = ({
  isOpen,
  user,
  onClose,
  onSubmit,
}) => {
  const [action, setAction] = useState<"CREDIT" | "DEBIT">("CREDIT");
  const [amount, setAmount] = useState<number>(1000);
  const [reasonCategory, setReasonCategory] = useState<DiamondAdjustmentCategory>("COMPENSATION");
  const [ticketReference, setTicketReference] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const quickChips = [500, 1000, 5000, 20000, 50000];
  const delta = action === "CREDIT" ? amount : -amount;
  const newBalance = Math.max(0, user.availableDiamonds + delta);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!amount || amount <= 0) {
      setError("Please specify a valid diamond quantity greater than 0.");
      return;
    }

    if (action === "DEBIT" && amount > user.availableDiamonds) {
      setError(`Cannot debit ${amount.toLocaleString()} diamonds. User only holds ${user.availableDiamonds.toLocaleString()} diamonds.`);
      return;
    }

    if (!adminNote.trim()) {
      setError("Please provide an administrative explanation note for the finance audit trail.");
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmit({
        action,
        amount,
        reasonCategory,
        adminNote: adminNote.trim(),
        ticketReference: ticketReference.trim() || undefined,
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Adjustment failed. Please try again.");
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
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center shrink-0">
              <Coins className="w-5 h-5 text-[#6DF8FB]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Adjust Diamond Balance</h3>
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
          {/* Action Segmented Switch */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#130538] border border-[#362168]">
            <button
              type="button"
              onClick={() => setAction("CREDIT")}
              className={`py-2 px-3 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                action === "CREDIT"
                  ? "bg-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.3)]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              Credit (+ Add Diamonds)
            </button>
            <button
              type="button"
              onClick={() => setAction("DEBIT")}
              className={`py-2 px-3 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                action === "DEBIT"
                  ? "bg-rose-600 text-white shadow-[0_0_12px_rgba(239,68,68,0.3)]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <MinusCircle className="w-4 h-4" />
              Debit (- Deduct Diamonds)
            </button>
          </div>

          {/* Balance Impact Strip */}
          <div className="p-4 rounded-2xl bg-[#130538] border border-[#362168] flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
                Current Balance
              </span>
              <DiamondAmount amount={user.availableDiamonds} size="sm" />
            </div>

            <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />

            <div className="text-right">
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
                Resulting Balance
              </span>
              <DiamondAmount
                amount={newBalance}
                size="sm"
                className={action === "CREDIT" ? "text-emerald-400" : "text-rose-400"}
              />
            </div>
          </div>

          {/* Amount Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-bold text-slate-300">
                Quantity of Diamonds <span className="text-rose-400">*</span>
              </label>
              <span className="text-slate-400 font-mono text-[11px]">
                {action === "CREDIT" ? `+${amount.toLocaleString()}` : `-${amount.toLocaleString()}`}
              </span>
            </div>
            <input
              type="number"
              min={1}
              step={100}
              value={amount}
              onChange={(e) => setAmount(Math.max(1, parseInt(e.target.value, 10) || 0))}
              className="w-full px-3.5 py-2 text-sm bg-[#130538] border border-[#362168] rounded-xl text-white font-bold focus:outline-none focus:border-[#6DF8FB]"
            />

            {/* Quick Amount Chips */}
            <div className="flex items-center gap-1.5 pt-1 overflow-x-auto">
              <span className="text-[10px] text-slate-500 font-semibold shrink-0">Quick:</span>
              {quickChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setAmount(chip)}
                  className="px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold bg-[#2A1A50] hover:bg-[#362168] text-slate-300 hover:text-white border border-[#362168] transition-colors cursor-pointer shrink-0"
                >
                  +{chip.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {/* Reason Category Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Audit Reason Category</label>
            <Select
              value={reasonCategory}
              onValueChange={(val) => setReasonCategory(val as DiamondAdjustmentCategory)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select reason category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="COMPENSATION">Stream / Call Technical Glitch Compensation</SelectItem>
                <SelectItem value="EVENT_REWARD">Event / Campaign Contest Prize</SelectItem>
                <SelectItem value="CHARGEBACK_REVERSAL">Chargeback Dispute Reversal</SelectItem>
                <SelectItem value="POLICY_PENALTY">Disciplinary Sanction / Policy Debit</SelectItem>
                <SelectItem value="ADMIN_CORRECTION">Administrative System Ledger Correction</SelectItem>
                <SelectItem value="OTHER">Other Manual Financial Adjustment</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Reference / Support Ticket ID */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">
              Support Ticket / External Reference (Optional)
            </label>
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={ticketReference}
                onChange={(e) => setTicketReference(e.target.value)}
                placeholder="e.g. TICKET-9921 or REF-STRIPE-440"
                className="w-full pl-9 pr-3 py-2 text-xs bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
              />
            </div>
          </div>

          {/* Admin Note / Explanation */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">
              Administrative Explanation <span className="text-rose-400">*</span>
            </label>
            <textarea
              rows={2}
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="State the detailed operational or financial justification for this adjustment..."
              className="w-full px-3 py-2 text-xs bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
            />
          </div>

          {action === "DEBIT" && (
            <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>
                <strong>Warning:</strong> Debiting diamonds will immediately decrease the user&apos;s wallet balance and generate an audit record.
              </span>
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
              disabled={isSubmitting}
              className={`px-5 py-2 text-xs font-bold rounded-full transition-all cursor-pointer disabled:opacity-50 ${
                action === "CREDIT"
                  ? "bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 text-[#130538] shadow-[0_0_12px_rgba(109,248,251,0.3)]"
                  : "bg-rose-600 hover:bg-rose-500 text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]"
              }`}
            >
              {isSubmitting
                ? "Processing..."
                : action === "CREDIT"
                ? `Confirm Credit +${amount.toLocaleString()} Diamonds`
                : `Confirm Debit -${amount.toLocaleString()} Diamonds`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
