import React, { useState } from "react";
import { ArrowRightLeft, Building2, User, X, AlertTriangle } from "lucide-react";
import { HostEntity } from "@/features/shared/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAgencies } from "@/features/shared/mock/mockData";

interface HostReassignAgencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  host: HostEntity | null;
  onConfirm: (destinationAgencyId: string, reason: string) => void;
}

export const HostReassignAgencyModal: React.FC<HostReassignAgencyModalProps> = ({
  isOpen,
  onClose,
  host,
  onConfirm,
}) => {
  if (!isOpen || !host) return null;

  return (
    <HostReassignModalContent
      key={host.id}
      host={host}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
};

const HostReassignModalContent: React.FC<{
  host: HostEntity;
  onClose: () => void;
  onConfirm: (destinationAgencyId: string, reason: string) => void;
}> = ({ host, onClose, onConfirm }) => {
  const agencies = getAgencies().filter((a) => a.id !== host.agencyId);
  const [selectedTarget, setSelectedTarget] = useState<string>(
    host.hostType === "UNDER_AGENCY" ? "INDIVIDUAL_DETACH" : (agencies[0]?.id ?? "")
  );
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError("Please provide a reason for reassignment (audit requirement)");
      return;
    }
    onConfirm(selectedTarget, reason.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-[#1F1142] border border-[#362168] rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#362168] bg-[#130538]/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-300">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Reassign Host Affiliation</h3>
              <p className="text-[11px] text-slate-400">
                Transfer {host.fullName} ({host.hostCode})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] text-slate-400 hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {/* Current Status Box */}
          <div className="p-3.5 rounded-xl bg-[#130538] border border-[#362168] flex items-center justify-between">
            <span className="text-slate-400 font-medium">Current Status:</span>
            {host.hostType === "UNDER_AGENCY" ? (
              <span className="font-bold text-pink-300 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                {host.agencyName} ({host.agencyCode})
              </span>
            ) : (
              <span className="font-bold text-purple-300 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                Individual Creator
              </span>
            )}
          </div>

          {/* Destination Selector */}
          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium block">
              New Affiliation Destination *
            </label>
            <Select value={selectedTarget} onValueChange={setSelectedTarget}>
              <SelectTrigger className="w-full bg-[#130538] border-[#362168] text-slate-200">
                <SelectValue placeholder="Choose new organization" />
              </SelectTrigger>
              <SelectContent className="bg-[#1F1142] border-[#362168] text-slate-200 max-h-56">
                <SelectItem value="INDIVIDUAL_DETACH">
                  Detach to Independent Individual Host
                </SelectItem>
                {agencies.map((agn) => (
                  <SelectItem key={agn.id} value={agn.id}>
                    Assign to: {agn.name} ({agn.code}) - {agn.commissionRate}% comm.
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Audit Reason Input */}
          <div className="space-y-1.5">
            <label className="text-slate-300 font-medium block">
              Administrative Reason *
            </label>
            <textarea
              rows={3}
              placeholder="Explain the reason for contract reassignment or detachment..."
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError("");
              }}
              className="w-full px-3 py-2 rounded-xl bg-[#130538] border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
            />
            {error && <p className="text-rose-400 text-[11px]">{error}</p>}
          </div>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              All future live call commissions will immediately route according to the new affiliation terms. Existing completed balances remain in the host wallet.
            </span>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-[#362168] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-bold text-slate-300 hover:text-white bg-[#130538] border border-[#362168] transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 transition-all cursor-pointer shadow-md inline-flex items-center gap-1.5"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Confirm Reassignment</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
