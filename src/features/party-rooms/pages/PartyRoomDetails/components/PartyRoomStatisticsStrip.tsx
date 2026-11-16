import React from "react";
import { Users, TrendingUp, Gift, MessageSquare } from "lucide-react";
import { PartyRoomStatistics } from "../../../types/partyRoom.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatNumber } from "@/lib/formatters";

interface PartyRoomStatisticsStripProps {
  statistics: PartyRoomStatistics;
}

export const PartyRoomStatisticsStrip: React.FC<PartyRoomStatisticsStripProps> = ({
  statistics,
}) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {/* 1. Total Participants */}
      <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase text-slate-400">
            Total Participants
          </span>
          <Users className="w-4 h-4 text-[#6DF8FB]" />
        </div>
        <div className="text-xl lg:text-2xl font-black text-white">
          {formatNumber(statistics.totalParticipants)}
        </div>
        <div className="mt-1 text-[10px] text-slate-400">
          Joined this session
        </div>
      </div>

      {/* 2. Peak Concurrent */}
      <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase text-slate-400">
            Peak Participants
          </span>
          <TrendingUp className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="text-xl lg:text-2xl font-black text-emerald-400">
          {formatNumber(statistics.peakParticipants)}
        </div>
        <div className="mt-1 text-[10px] text-slate-400">
          Max concurrent online
        </div>
      </div>

      {/* 3. Diamonds Received */}
      <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase text-slate-400">
            Diamonds Received
          </span>
          <span className="text-xs">💎</span>
        </div>
        <div className="mt-1">
          <DiamondAmount amount={statistics.diamondsReceived} size="md" />
        </div>
        <div className="mt-1 text-[10px] text-slate-400">
          Total stage revenue
        </div>
      </div>

      {/* 4. Total Gifts */}
      <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase text-slate-400">
            Total Gifts
          </span>
          <Gift className="w-4 h-4 text-[#FF8C42]" />
        </div>
        <div className="text-xl lg:text-2xl font-black text-white">
          {formatNumber(statistics.totalGifts)}
        </div>
        <div className="mt-1 text-[10px] text-slate-400">
          Sent to mic stage
        </div>
      </div>

      {/* 5. Chat Messages */}
      <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-lg col-span-2 sm:col-span-1">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase text-slate-400">
            Chat Messages
          </span>
          <MessageSquare className="w-4 h-4 text-purple-400" />
        </div>
        <div className="text-xl lg:text-2xl font-black text-white">
          {formatNumber(statistics.totalChatMessages)}
        </div>
        <div className="mt-1 text-[10px] text-slate-400">
          Public interaction
        </div>
      </div>
    </div>
  );
};
