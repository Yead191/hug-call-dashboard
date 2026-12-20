import React, { useState } from "react";
import { X, AlertTriangle, Send } from "lucide-react";
import { LiveStreamEntity } from "../../../types/liveStream.types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getImageUrl } from "@/lib/getImageUrl";

interface IssueWarningModalProps {
  isOpen: boolean;
  stream: LiveStreamEntity | null;
  onClose: () => void;
  onConfirm: (data: { reason: string; description: string; severity: string }) => void;
}

export const IssueWarningModal: React.FC<IssueWarningModalProps> = ({
  isOpen,
  stream,
  onClose,
  onConfirm,
}) => {
  const [reason, setReason] = useState("LANGUAGE_GUIDELINES");
  const [severity, setSeverity] = useState("OFFICIAL_WARNING");
  const [description, setDescription] = useState(
    "Please adhere to platform community guidelines. Inappropriate audio/visual behavior or offensive language will lead to immediate broadcast termination."
  );

  if (!isOpen || !stream) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    onConfirm({ reason, description: description.trim(), severity });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="fixed inset-0 bg-[#0c0326]/85 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-lg rounded-3xl bg-[#1F1142] border border-[#362168] shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#362168] bg-[#130538]/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Issue In-Stream Warning</h3>
              <p className="text-xs text-slate-400">
                Pops up an official banner on the host's mobile screen
              </p>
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
          <div className="p-3.5 rounded-2xl bg-[#130538] border border-[#362168] flex items-center gap-3">
            <img
              src={getImageUrl(stream.host.avatar)}
              alt={stream.host.name}
              className="w-10 h-10 rounded-xl object-cover border border-[#362168]"
            />
            <div>
              <div className="font-bold text-white text-xs">{stream.host.name}</div>
              <div className="text-[11px] text-slate-400 font-mono">
                @{stream.host.username} • Stream #{stream.id}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-slate-300 font-bold">Warning Level</label>
              <Select value={severity} onValueChange={setSeverity}>
                <SelectTrigger className="w-full bg-[#130538] border-[#362168] text-slate-200 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1F1142] border-[#362168] text-slate-200">
                  <SelectItem value="NOTICE">Gentle Notice</SelectItem>
                  <SelectItem value="OFFICIAL_WARNING">Official Policy Warning</SelectItem>
                  <SelectItem value="FINAL_WARNING">Final Strike Warning</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-300 font-bold">Violation Category</label>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger className="w-full bg-[#130538] border-[#362168] text-slate-200 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1F1142] border-[#362168] text-slate-200">
                  <SelectItem value="LANGUAGE_GUIDELINES">Abusive / Vulgar Language</SelectItem>
                  <SelectItem value="INAPPROPRIATE_ATTIRE">
                    Inappropriate Attire / Gestures
                  </SelectItem>
                  <SelectItem value="SPAM_SOLICITATION">Unsolicited Promotion / Spam</SelectItem>
                  <SelectItem value="HARASSMENT">Audience / Co-Host Harassment</SelectItem>
                  <SelectItem value="OTHER">General Platform Warning</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300 font-bold">
              Warning Message (Displayed to Host) *
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#130538] border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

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
              className="px-6 py-2.5 rounded-full text-xs font-bold text-[#130538] bg-amber-400 hover:bg-amber-300 transition-all cursor-pointer shadow-[0_0_15px_rgba(251,191,36,0.25)] inline-flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Dispatch Warning Banner</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
