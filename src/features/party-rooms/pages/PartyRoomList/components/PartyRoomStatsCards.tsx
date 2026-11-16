import React from "react";
import { Radio, Users, ShieldAlert, Disc } from "lucide-react";
import { PartyRoomOverallStats, PartyRoomTab } from "../../../types/partyRoom.types";
import { formatNumber } from "@/lib/formatters";

interface PartyRoomStatsCardsProps {
  stats: PartyRoomOverallStats;
  selectedTab?: PartyRoomTab;
  onSelectTab?: (tab: PartyRoomTab) => void;
}

export const PartyRoomStatsCards: React.FC<PartyRoomStatsCardsProps> = ({
  stats,
  selectedTab,
  onSelectTab,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-300 tracking-wide">Statistics Cards</h3>
        <span className="text-[11px] text-slate-500 font-medium">Real-time voice telemetry</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Total Rooms */}
        <div
          onClick={() => onSelectTab?.("ALL")}
          className={`p-5 rounded-2xl bg-[#1F1142] border transition-all cursor-pointer group shadow-lg relative overflow-hidden ${
            selectedTab === "ALL"
              ? "border-[#6DF8FB] ring-1 ring-[#6DF8FB]/30"
              : "border-[#362168] hover:border-[#6DF8FB]/40"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">Total Rooms</span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Disc className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl lg:text-3xl font-black text-white group-hover:text-[#6DF8FB] transition-colors">
            {formatNumber(stats.totalRooms)}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">All registered audio rooms</p>
        </div>

        {/* 2. Active Rooms (Green) */}
        <div
          onClick={() => onSelectTab?.("LIVE")}
          className={`p-5 rounded-2xl bg-[#1F1142] border transition-all cursor-pointer group shadow-lg relative overflow-hidden ${
            selectedTab === "LIVE"
              ? "border-emerald-500 ring-1 ring-emerald-500/30"
              : "border-[#362168] hover:border-emerald-500/50"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">Active Rooms</span>
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
              <Radio className="w-2.5 h-2.5 text-emerald-400 animate-pulse" />
              <span>LIVE</span>
            </div>
          </div>
          <div className="text-2xl lg:text-3xl font-black text-[#22c55e] group-hover:brightness-110 transition-colors">
            {formatNumber(stats.activeRooms)}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Currently broadcasting on mic</p>
        </div>

        {/* 3. Total Participants */}
        <div className="p-5 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-lg relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">Total Participants</span>
            <div className="w-8 h-8 rounded-xl bg-[#6DF8FB]/10 border border-[#6DF8FB]/20 flex items-center justify-center text-[#6DF8FB]">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl lg:text-3xl font-black text-white">
            {formatNumber(stats.totalParticipants)}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Speakers & listeners online</p>
        </div>

        {/* 4. Reported Rooms (Red) */}
        <div
          onClick={() => onSelectTab?.("REPORTED")}
          className={`p-5 rounded-2xl bg-[#1F1142] border transition-all cursor-pointer group shadow-lg relative overflow-hidden ${
            selectedTab === "REPORTED"
              ? "border-rose-500 ring-1 ring-rose-500/30"
              : "border-[#362168] hover:border-rose-500/50"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400">Reported Rooms</span>
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 text-[10px] font-bold">
              <ShieldAlert className="w-2.5 h-2.5" />
              <span>ALERT</span>
            </div>
          </div>
          <div className="text-2xl lg:text-3xl font-black text-[#ef4444] group-hover:brightness-110 transition-colors">
            {formatNumber(stats.reportedRooms)}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Pending safety review</p>
        </div>
      </div>
    </div>
  );
};
