import React from "react";
import {
  Globe,
  Lock,
  Building2,
  Clock,
  Calendar,
  Layers,
  Volume2,
} from "lucide-react";
import { PartyRoomEntity } from "../../../types/partyRoom.types";

const formatDuration = (seconds: number): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

interface PartyRoomOverviewCardProps {
  room: PartyRoomEntity;
}

export const PartyRoomOverviewCard: React.FC<PartyRoomOverviewCardProps> = ({
  room,
}) => {
  const getPrivacyBadge = () => {
    switch (room.privacy) {
      case "PUBLIC":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#6DF8FB]/10 border border-[#6DF8FB]/30 text-[#6DF8FB] text-xs font-semibold">
            <Globe className="w-3 h-3" />
            Public Access
          </span>
        );
      case "PASSWORD_PROTECTED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
            <Lock className="w-3 h-3" />
            Password Protected
          </span>
        );
      case "AGENCY_EXCLUSIVE":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-400 text-xs font-semibold">
            <Building2 className="w-3 h-3" />
            Agency Exclusive
          </span>
        );
    }
  };

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-[#362168] pb-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-[#6DF8FB]" />
          <span>Room Overview</span>
        </h3>
        {getPrivacyBadge()}
      </div>

      {/* Description */}
      <p className="text-xs text-slate-300 leading-relaxed bg-[#130538] p-3 rounded-xl border border-[#362168]">
        {room.description || "No description provided for this room."}
      </p>

      {/* Room Details Grid */}
      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-[#130538] border border-[#362168] space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">
            Category
          </span>
          <span className="font-semibold text-white">{room.category}</span>
        </div>

        <div className="p-3 rounded-xl bg-[#130538] border border-[#362168] space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">
            Mic Capacity
          </span>
          <span className="font-semibold text-[#6DF8FB] flex items-center gap-1">
            <Layers className="w-3 h-3" />
            {room.occupiedSeats} / {room.totalSeats} Mic Slots
          </span>
        </div>

        <div className="p-3 rounded-xl bg-[#130538] border border-[#362168] space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">
            Started At
          </span>
          <span className="font-medium text-slate-300 flex items-center gap-1">
            <Calendar className="w-3 h-3 text-slate-500" />
            {new Date(room.startedAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>

        <div className="p-3 rounded-xl bg-[#130538] border border-[#362168] space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">
            Duration
          </span>
          <span className="font-medium text-slate-300 flex items-center gap-1">
            <Clock className="w-3 h-3 text-slate-500" />
            {formatDuration(room.durationSeconds)}
          </span>
        </div>
      </div>
    </div>
  );
};
