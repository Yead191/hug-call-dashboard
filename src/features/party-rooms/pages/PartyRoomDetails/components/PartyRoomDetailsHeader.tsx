import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Copy,
  Check,
  StopCircle,
  MessageSquare,
  MessageSquareOff,
  User,
  Radio,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import { PartyRoomEntity } from "../../../types/partyRoom.types";

interface PartyRoomDetailsHeaderProps {
  room: PartyRoomEntity;
  onCloseRoom: () => void;
  onToggleChat: () => void;
}

export const PartyRoomDetailsHeader: React.FC<PartyRoomDetailsHeaderProps> = ({
  room,
  onCloseRoom,
  onToggleChat,
}) => {
  const navigate = useNavigate();
  const [copied, setCopied] = React.useState(false);

  const handleCopyId = () => {
    navigator.clipboard.writeText(room.id);
    setCopied(true);
    toast.success(`Copied Room ID: ${room.id}`);
    setTimeout(() => setCopied(false), 2000);
  };

  const isLive = room.status === "LIVE" || room.status === "REPORTED";

  return (
    <div className="space-y-4">
      {/* Back button & Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <button
          onClick={() => navigate("/party-rooms")}
          className="flex items-center gap-1.5 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Party Rooms</span>
        </button>
        <span>/</span>
        <span className="text-slate-200 font-medium truncate max-w-[200px]">
          {room.title}
        </span>
      </div>

      {/* Main Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-xl">
        <div className="flex items-center gap-4">
          <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-[#130538] border border-[#362168] flex-shrink-0 shadow-inner">
            <img
              src={room.coverUrl}
              alt={room.title}
              className="w-full h-full object-cover"
            />
            {isLive && (
              <span className="absolute top-1.5 left-1.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#130538] animate-pulse" />
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl lg:text-2xl font-black text-white tracking-tight">
                {room.title}
              </h1>

              {/* Status pill */}
              {room.status === "LIVE" && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                  <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
                  Live Now
                </span>
              )}
              {room.status === "REPORTED" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-bold">
                  <ShieldAlert className="w-3 h-3 text-rose-400" />
                  Reported ({room.reports.length})
                </span>
              )}
              {room.status === "ENDED" && (
                <span className="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400 text-xs font-semibold">
                  Ended
                </span>
              )}
              {room.status === "TERMINATED" && (
                <span className="px-2.5 py-0.5 rounded-full bg-rose-950/40 border border-rose-800/40 text-rose-400 text-xs font-bold">
                  Terminated
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-400">
              <button
                onClick={handleCopyId}
                className="flex items-center gap-1 font-mono text-[#6DF8FB] hover:text-white transition-colors"
                title="Copy Room ID"
              >
                <span>{room.id}</span>
                {copied ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </button>
              <span>•</span>
              <span className="font-semibold text-slate-300">
                {room.category}
              </span>
              <span>•</span>
              <span>Host: <strong className="text-white">{room.host.name}</strong></span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => navigate(`/hosts/${room.host.id}`)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#130538] border border-[#362168] text-xs font-semibold text-slate-300 hover:text-white hover:border-[#6DF8FB]/40 transition-colors"
          >
            <User className="w-3.5 h-3.5 text-purple-400" />
            <span>View Host</span>
          </button>

          {isLive && (
            <>
              <button
                onClick={onToggleChat}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  room.chatEnabled
                    ? "bg-[#130538] border-[#362168] text-slate-300 hover:text-white"
                    : "bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20"
                }`}
              >
                {room.chatEnabled ? (
                  <>
                    <MessageSquareOff className="w-3.5 h-3.5 text-amber-400" />
                    <span>Freeze Chat</span>
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Unfreeze Chat</span>
                  </>
                )}
              </button>

              <button
                onClick={onCloseRoom}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/20 transition-colors"
              >
                <StopCircle className="w-3.5 h-3.5" />
                <span>Close Room</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
