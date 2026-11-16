import React, { useState } from "react";
import { AlertTriangle, X, StopCircle } from "lucide-react";
import { PartyRoomEntity } from "../../../types/partyRoom.types";

interface CloseRoomModalProps {
  room: PartyRoomEntity | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (roomId: string, reason: string, note?: string) => void;
}

const TERMINATION_REASONS = [
  "Safety / Terms of Service Violation",
  "Abusive Language & Verbal Harassment",
  "Explicit or Inappropriate Audio Content",
  "Copyrighted Audio / Music Streaming",
  "Underage Host / Participant",
  "Emergency Administrative Kill-Switch",
  "Host Requested Room Teardown",
  "Other Policy Violation",
];

export const CloseRoomModal: React.FC<CloseRoomModalProps> = ({
  room,
  isOpen,
  onClose,
  onConfirm,
}) => {
  const [reason, setReason] = useState<string>(TERMINATION_REASONS[0]);
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !room) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      onConfirm(room.id, reason, note.trim() || undefined);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-md rounded-2xl bg-[#130538] border border-rose-500/40 p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Close Party Room</h3>
              <p className="text-xs text-rose-400/80 font-medium">
                Immediately sever voice session
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#1F1142] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-[#1F1142] border border-[#362168] space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Room Title:</span>
            <span className="font-bold text-white">{room.title}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Room ID:</span>
            <span className="font-mono text-[#6DF8FB]">{room.id}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Host:</span>
            <span className="text-slate-200">
              {room.host.name} (@{room.host.username})
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Active On Mic:</span>
            <span className="text-emerald-400 font-semibold">
              {room.occupiedSeats} / {room.totalSeats} seats
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Termination Reason <span className="text-rose-400">*</span>
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-white focus:outline-none focus:border-rose-500"
            >
              {TERMINATION_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Admin Moderation Note (Optional)
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Provide context or instructions for host..."
              className="w-full px-3 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs font-semibold text-slate-300 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white shadow-lg shadow-rose-600/20 transition-colors disabled:opacity-50"
            >
              <StopCircle className="w-4 h-4" />
              <span>{isSubmitting ? "Terminating..." : "Force Close Room"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
