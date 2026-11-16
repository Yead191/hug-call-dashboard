import React from "react";
import {
  Users,
  TrendingUp,
  Eye,
  Gift,
  MessageSquare,
  UserPlus,
  Clock,
  Award,
} from "lucide-react";
import { LiveStreamStatistics } from "../../../types/liveStream.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatNumber } from "@/lib/formatters";

interface LiveStreamMetricsCardsProps {
  statistics: LiveStreamStatistics;
}

const formatSeconds = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s > 0 ? `${s}s` : ""}`;
};

export const LiveStreamMetricsCards: React.FC<LiveStreamMetricsCardsProps> = ({
  statistics,
}) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 xl:grid-cols-8 gap-3">
      {/* 1. Current Viewers */}
      <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
        <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
          <Users className="w-3 h-3 text-[#6DF8FB]" />
          <span>Watching</span>
        </div>
        <div className="text-lg font-black text-white">
          {formatNumber(statistics.currentViewers)}
        </div>
        <div className="text-[10px] text-emerald-400 font-semibold">Active now</div>
      </div>

      {/* 2. Peak Viewers */}
      <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
        <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
          <TrendingUp className="w-3 h-3 text-purple-400" />
          <span>Peak Audience</span>
        </div>
        <div className="text-lg font-black text-white">
          {formatNumber(statistics.peakViewers)}
        </div>
        <div className="text-[10px] text-slate-400">Record high</div>
      </div>

      {/* 3. Unique Viewers */}
      <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
        <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
          <Eye className="w-3 h-3 text-blue-400" />
          <span>Unique Reach</span>
        </div>
        <div className="text-lg font-black text-white">
          {formatNumber(statistics.totalUniqueViewers)}
        </div>
        <div className="text-[10px] text-slate-400">Total visitors</div>
      </div>

      {/* 4. Diamonds Received */}
      <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1 col-span-2 sm:col-span-1">
        <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
          <Award className="w-3 h-3 text-[#6DF8FB]" />
          <span>Diamonds</span>
        </div>
        <div className="text-base font-black text-[#6DF8FB]">
          <DiamondAmount amount={statistics.diamondsReceived} size="sm" />
        </div>
        <div className="text-[10px] text-slate-400">Room total</div>
      </div>

      {/* 5. Total Gifts Sent */}
      <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
        <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
          <Gift className="w-3 h-3 text-pink-400" />
          <span>Gifts Sent</span>
        </div>
        <div className="text-lg font-black text-white">
          {formatNumber(statistics.totalGifts)}
        </div>
        <div className="text-[10px] text-pink-400 font-semibold">Virtual tokens</div>
      </div>

      {/* 6. Total Comments */}
      <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
        <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
          <MessageSquare className="w-3 h-3 text-amber-400" />
          <span>Live Chats</span>
        </div>
        <div className="text-lg font-black text-white">
          {formatNumber(statistics.totalComments)}
        </div>
        <div className="text-[10px] text-slate-400">Messages sent</div>
      </div>

      {/* 7. New Followers */}
      <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
        <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
          <UserPlus className="w-3 h-3 text-emerald-400" />
          <span>Followers</span>
        </div>
        <div className="text-lg font-black text-emerald-400">
          +{formatNumber(statistics.newFollowers)}
        </div>
        <div className="text-[10px] text-slate-400">Gained live</div>
      </div>

      {/* 8. Avg Watch Duration */}
      <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
        <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
          <Clock className="w-3 h-3 text-purple-400" />
          <span>Avg Watch</span>
        </div>
        <div className="text-lg font-black text-white font-mono">
          {formatSeconds(statistics.averageWatchDurationSeconds)}
        </div>
        <div className="text-[10px] text-slate-400">Per session</div>
      </div>
    </div>
  );
};
