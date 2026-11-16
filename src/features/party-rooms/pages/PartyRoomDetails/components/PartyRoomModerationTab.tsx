import React, { useState } from "react";
import {
  ShieldAlert,
  MessageSquareOff,
  MessageSquare,
  Lock,
  AlertTriangle,
  StopCircle,
  CheckCircle,
  Bell,
  Scale,
} from "lucide-react";
import { toast } from "sonner";
import { PartyRoomEntity } from "../../../types/partyRoom.types";

interface PartyRoomModerationTabProps {
  room: PartyRoomEntity;
  onToggleChat: () => void;
  onLockAllSeats: (lock: boolean) => void;
  onIssueWarning: (reason: string) => void;
  onCloseRoom: () => void;
}

export const PartyRoomModerationTab: React.FC<PartyRoomModerationTabProps> = ({
  room,
  onToggleChat,
  onLockAllSeats,
  onIssueWarning,
  onCloseRoom,
}) => {
  const [warningText, setWarningText] = useState("");
  const [showWarningInput, setShowWarningInput] = useState(false);

  const isLive = room.status === "LIVE" || room.status === "REPORTED";

  const handleSendWarning = (e: React.FormEvent) => {
    e.preventDefault();
    if (!warningText.trim()) {
      toast.error("Please enter a warning reason.");
      return;
    }
    onIssueWarning(warningText.trim());
    setWarningText("");
    setShowWarningInput(false);
  };

  const emptySeatsCount = room.seats.filter((s) => !s.participant && !s.isLocked).length;
  const lockedSeatsCount = room.seats.filter((s) => s.isLocked).length;

  return (
    <div className="space-y-6">
      {/* Moderation Status Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Chat Status */}
        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase text-slate-400">
              Room Chat State
            </span>
            {room.chatEnabled ? (
              <MessageSquare className="w-4 h-4 text-emerald-400" />
            ) : (
              <MessageSquareOff className="w-4 h-4 text-amber-400" />
            )}
          </div>
          <div className="text-lg font-bold text-white flex items-center gap-2">
            {room.chatEnabled ? (
              <span className="text-emerald-400">Active & Open</span>
            ) : (
              <span className="text-amber-400">Frozen / Muted</span>
            )}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            {room.chatEnabled
              ? "All listeners can post messages"
              : "Text stream suspended by admin"}
          </p>
        </div>

        {/* Warnings Count */}
        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase text-slate-400">
              Formal Warnings
            </span>
            <Bell className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-lg font-bold text-white">
            {room.warningsIssued} issued
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            {room.warningsIssued > 0
              ? "Host alerted of audio violations"
              : "Zero infractions logged"}
          </p>
        </div>

        {/* Safety Reports */}
        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase text-slate-400">
              Active Reports
            </span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-lg font-bold text-rose-400">
            {room.reports.filter((r) => r.status === "PENDING").length} pending
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            {room.reports.length} total reports filed by users
          </p>
        </div>
      </div>

      {/* Administrative Control Center */}
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-[#362168] pb-3">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#6DF8FB]" />
            <h3 className="text-sm font-bold text-white">
              Platform Safety & Enforcement Controls
            </h3>
          </div>
          <span className="text-xs text-slate-400">Immediate execution</span>
        </div>

        {isLive ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Control 1: Chat Freeze */}
            <div className="p-4 rounded-xl bg-[#130538] border border-[#362168] flex items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <MessageSquareOff className="w-3.5 h-3.5 text-amber-400" />
                  <span>Freeze Public Room Chat</span>
                </h4>
                <p className="text-[11px] text-slate-400">
                  Instantly block audience comments and emoji floods.
                </p>
              </div>
              <button
                onClick={onToggleChat}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  room.chatEnabled
                    ? "bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40"
                    : "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/40"
                }`}
              >
                {room.chatEnabled ? "Freeze Chat" : "Unfreeze"}
              </button>
            </div>

            {/* Control 2: Lock All Empty Seats */}
            <div className="p-4 rounded-xl bg-[#130538] border border-[#362168] flex items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-purple-400" />
                  <span>Lock Empty Mic Slots</span>
                </h4>
                <p className="text-[11px] text-slate-400">
                  {emptySeatsCount > 0
                    ? `${emptySeatsCount} open slots can be locked`
                    : `${lockedSeatsCount} slots locked`}
                </p>
              </div>
              <button
                onClick={() => onLockAllSeats(emptySeatsCount > 0)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#1F1142] hover:bg-[#2A1A50] text-slate-200 border border-[#362168] transition-colors whitespace-nowrap"
              >
                {emptySeatsCount > 0 ? "Lock All Open" : "Unlock Slots"}
              </button>
            </div>

            {/* Control 3: Official Warning Broadcast */}
            <div className="p-4 rounded-xl bg-[#130538] border border-[#362168] md:col-span-2 space-y-3">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-yellow-400" />
                    <span>Broadcast Formal Policy Warning</span>
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Sends an official compliance banner directly into the host's screen & audio log.
                  </p>
                </div>
                {!showWarningInput && (
                  <button
                    onClick={() => setShowWarningInput(true)}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-yellow-500/20 text-yellow-300 hover:bg-yellow-500/30 border border-yellow-500/40 transition-colors"
                  >
                    Issue Warning
                  </button>
                )}
              </div>

              {showWarningInput && (
                <form onSubmit={handleSendWarning} className="flex gap-2 pt-2 border-t border-[#362168]">
                  <input
                    type="text"
                    value={warningText}
                    onChange={(e) => setWarningText(e.target.value)}
                    placeholder="e.g. Vulgar audio content detected on mic. Please moderate immediately."
                    className="flex-1 px-3 py-1.5 rounded-lg bg-[#1F1142] border border-[#362168] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-yellow-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowWarningInput(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-yellow-500 text-[#130538] hover:bg-yellow-400 shadow-md"
                  >
                    Send Alert
                  </button>
                </form>
              )}
            </div>

            {/* Control 4: Emergency Force Close */}
            <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-900/40 md:col-span-2 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                  <StopCircle className="w-4 h-4 text-rose-400" />
                  <span>Force Sever Session & Close Room</span>
                </h4>
                <p className="text-[11px] text-rose-300/70">
                  Immediately ejects all speakers and audience, revokes audio token, and terminates room.
                </p>
              </div>
              <button
                onClick={onCloseRoom}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/20 transition-colors whitespace-nowrap"
              >
                Force Close Room
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-[#130538] border border-[#362168] text-center space-y-2">
            <CheckCircle className="w-8 h-8 text-slate-500 mx-auto" />
            <h4 className="text-sm font-bold text-white">Room Is Not Active</h4>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              This party room has already concluded ({room.status.toLowerCase()}). Real-time moderation actions are disabled.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
