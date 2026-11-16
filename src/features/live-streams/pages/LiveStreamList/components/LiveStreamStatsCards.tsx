import React from "react";
import { Radio, Users, ShieldAlert, Award } from "lucide-react";
import { LiveOverallStatistics, LiveListTab } from "../../../types/liveStream.types";
import { formatNumber } from "@/lib/formatters";
import { DiamondAmount } from "@/components/common/DiamondAmount";

interface LiveStreamStatsCardsProps {
  stats: LiveOverallStatistics;
  onSelectTab?: (tab: LiveListTab) => void;
}

export const LiveStreamStatsCards: React.FC<LiveStreamStatsCardsProps> = ({
  stats,
  onSelectTab,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Currently Broadcasting */}
      <div
        onClick={() => onSelectTab?.("LIVE")}
        className="p-5 rounded-2xl bg-[#1F1142] border border-[#362168] hover:border-[#6DF8FB]/50 transition-all cursor-pointer group shadow-lg relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-full blur-2xl group-hover:bg-rose-500/20 transition-colors" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Broadcasting Now
          </span>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-bold">
            <Radio className="w-2.5 h-2.5 text-rose-400 animate-pulse" />
            <span>LIVE</span>
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black text-white group-hover:text-[#6DF8FB] transition-colors">
            {stats.currentlyLive}
          </span>
          <span className="text-xs text-slate-400">active rooms</span>
        </div>

        <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-1.5">
          <span className="text-emerald-400 font-semibold">
            {formatNumber(stats.todaySessions)}
          </span>
          <span>sessions hosted today</span>
        </div>
      </div>

      {/* 2. Total Live Viewers */}
      <div className="p-5 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#6DF8FB]/10 rounded-full blur-2xl" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Live Viewers
          </span>
          <div className="w-8 h-8 rounded-xl bg-[#6DF8FB]/15 border border-[#6DF8FB]/30 flex items-center justify-center text-[#6DF8FB]">
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black text-white">
            {formatNumber(stats.totalLiveViewers)}
          </span>
          <span className="text-xs text-slate-400">watching now</span>
        </div>

        <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-1.5">
          <span className="text-[#6DF8FB] font-semibold">
            {formatNumber(stats.peakConcurrentViewers)}
          </span>
          <span>peak concurrent viewers</span>
        </div>
      </div>

      {/* 3. Diamonds Received */}
      <div className="p-5 rounded-2xl bg-[#1F1142] border border-[#362168] shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#FF8C42]/10 rounded-full blur-2xl" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Diamonds Generated
          </span>
          <div className="w-8 h-8 rounded-xl bg-[#FF8C42]/15 border border-[#FF8C42]/30 flex items-center justify-center text-[#FF8C42]">
            <Award className="w-4 h-4" />
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <DiamondAmount amount={stats.totalDiamondsReceived} size="lg" />
        </div>

        <div className="mt-2 text-[11px] text-slate-400">
          <span>Accumulated across all streaming rooms</span>
        </div>
      </div>

      {/* 4. Safety & Moderation */}
      <div
        onClick={() => onSelectTab?.("REPORTED")}
        className="p-5 rounded-2xl bg-[#1F1142] border border-[#362168] hover:border-amber-500/50 transition-all cursor-pointer group shadow-lg relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-colors" />
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Reports & Actions
          </span>
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <ShieldAlert className="w-4 h-4" />
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black text-white group-hover:text-amber-300 transition-colors">
            {stats.reportedSessions}
          </span>
          <span className="text-xs text-amber-400 font-bold">reported rooms</span>
        </div>

        <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-1.5">
          <span className="text-rose-400 font-semibold">{stats.terminatedSessions}</span>
          <span>terminated sessions</span>
        </div>
      </div>
    </div>
  );
};
