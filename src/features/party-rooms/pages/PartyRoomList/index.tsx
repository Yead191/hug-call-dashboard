import React from "react";
import { Users } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatDiamonds } from "@/lib/formatters";

const MOCK_ROOMS = [
  {
    id: "rm-101",
    roomName: "Late Night Karaoke & Chill",
    ownerName: "DJ Alex",
    category: "KARAOKE",
    seatsCount: 9,
    occupiedSeats: 7,
    totalParticipants: 184,
    diamondsCollected: 45200,
    status: "ACTIVE",
  },
  {
    id: "rm-102",
    roomName: "Global Gaming Talk & Team Ups",
    ownerName: "ViperGamer",
    category: "GAMING",
    seatsCount: 6,
    occupiedSeats: 6,
    totalParticipants: 95,
    diamondsCollected: 18900,
    status: "ACTIVE",
  },
  {
    id: "rm-103",
    roomName: "Acoustic Sing-Along Sessions",
    ownerName: "Aria Thorne",
    category: "PARTY",
    seatsCount: 9,
    occupiedSeats: 4,
    totalParticipants: 320,
    diamondsCollected: 89400,
    status: "ACTIVE",
  },
];

export const PartyRoomListPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Multi-Voice Party Rooms"
        description="Monitor multi-seat audio/video rooms, seat occupancy, real-time gifting, and voice chat moderation."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MOCK_ROOMS.map((room) => (
          <div
            key={room.id}
            className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-4 hover:border-[#6DF8FB]/40 transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#2A1A50] text-[#6DF8FB] border border-[#362168] uppercase">
                {room.category}
              </span>
              <StatusBadge status={room.status} />
            </div>

            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                {room.roomName}
              </h3>
              <p className="text-xs text-slate-400">Created by {room.ownerName}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#130538] border border-[#362168] text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">Mic Seats</span>
                <span className="font-bold text-white">
                  {room.occupiedSeats} / {room.seatsCount} Occupied
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Room Diamonds</span>
                <span className="font-bold text-[#6DF8FB]">
                  {formatDiamonds(room.diamondsCollected)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Users className="w-4 h-4 text-slate-400" />
              <span>{room.totalParticipants} listening in room</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PartyRoomListPage;
