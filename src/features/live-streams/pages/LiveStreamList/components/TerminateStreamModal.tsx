import React, { useState } from "react";
import { X, StopCircle, AlertTriangle, ShieldAlert } from "lucide-react";
import { LiveStreamEntity } from "../../../types/liveStream.types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TerminateStreamModalProps {
  isOpen: boolean;
  stream: LiveStreamEntity | null;
  onClose: () => void;
  onConfirm: (data: { reason: string; note: string; suspendHost: boolean }) => void;
}

export const TerminateStreamModal: React.FC<TerminateStreamModalProps> = ({
  isOpen,
  stream,
  onClose,
  onConfirm,
}) => {
  const [reason, setReason] = useState("COMMUNITY_GUIDELINE_VIOLATION");
  const [note, setNote] = useState("");
  const [suspendHost, setSuspendHost] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen || !stream) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) {
      setError("Please provide an administrative reason / note for audit history.");
      return;
    }
    onConfirm({ reason, note: note.trim(), suspendHost });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-[#0c0326]/85 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-lg rounded-3xl bg-[#1F1142] border border-[#362168] shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#362168] bg-[#130538]/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <StopCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Terminate Live Broadcast</h3>
              <p className="text-xs text-slate-400">Immediate enforcement action</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] text-slate-400 hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {/* Target Impact Alert */}
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 space-y-1">
            <div className="flex items-center gap-2 font-bold text-rose-200">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>You are severing this live connection</span>
            </div>
            <p className="text-[11px] text-slate-300 pl-6">
              Room <strong className="text-white font-mono">"{stream.title}"</strong> hosted by{" "}
              <strong className="text-white">@{stream.host.username}</strong> will be shut down
              immediately, disconnecting all {stream.currentViewers} active viewers.
            </p>
          </div>

          {/* Reason Select */}
          <div className="space-y-1.5">
            <label className="text-slate-300 font-bold">Policy Violation Category *</label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger className="w-full bg-[#130538] border-[#362168] text-slate-200 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#1F1142] border-[#362168] text-slate-200">
                <SelectItem value="COMMUNITY_GUIDELINE_VIOLATION">
                  Community Guideline Violation
                </SelectItem>
                <SelectItem value="INAPPROPRIATE_CONTENT">Inappropriate / Adult Content</SelectItem>
                <SelectItem value="HARASSMENT_AND_HATE_SPEECH">Harassment & Hate Speech</SelectItem>
                <SelectItem value="UNDERAGE_POLICY_VIOLATION">
                  Underage Streamer Policy (&lt;18)
                </SelectItem>
                <SelectItem value="COPYRIGHT_INFRINGEMENT">
                  Copyright / Unauthorized Audio-Video
                </SelectItem>
                <SelectItem value="SCAM_OR_FRAUD">Scam, Fraud, or Diamond Begging</SelectItem>
                <SelectItem value="EMERGENCY_INTERVENTION">
                  Safety Emergency / Platform Hazard
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Administrative Note */}
          <div className="space-y-1.5">
            <label className="text-slate-300 font-bold">
              Administrative Reason / Explanation *
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                if (error) setError("");
              }}
              placeholder="Explain the incident for audit logs and host notification..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#130538] border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
            />
            {error && <p className="text-rose-400 text-[11px]">{error}</p>}
          </div>

          {/* Checkbox: Also Suspend Host */}
          <div className="p-3.5 rounded-2xl bg-[#130538] border border-[#362168] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <div>
                <div className="font-bold text-white text-xs">Also Suspend Creator Account</div>
                <div className="text-[10px] text-slate-400">
                  Prevent host @{stream.host.username} from starting new streams
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={suspendHost}
              onChange={(e) => setSuspendHost(e.target.checked)}
              className="w-4 h-4 rounded text-rose-500 bg-[#1F1142] border-[#362168] focus:ring-0 cursor-pointer"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#362168]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full text-xs font-bold text-slate-300 hover:text-white bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 transition-all cursor-pointer shadow-[0_0_15px_rgba(225,29,72,0.3)] inline-flex items-center gap-2"
            >
              <StopCircle className="w-4 h-4" />
              <span>Confirm Sever & Terminate</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
