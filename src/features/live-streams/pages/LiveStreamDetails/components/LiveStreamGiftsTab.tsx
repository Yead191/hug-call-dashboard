import React from "react";
import {
  Gift,
  Award,
  Users,
  TrendingUp,
  Clock,
  Sparkles,
} from "lucide-react";
import { LiveGiftsData } from "../../../types/liveStream.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatNumber } from "@/lib/formatters";
import { formatDateTime } from "@/lib/date";
import { getImageUrl } from "@/lib/getImageUrl";

interface LiveStreamGiftsTabProps {
  giftsData: LiveGiftsData;
}

export const LiveStreamGiftsTab: React.FC<LiveStreamGiftsTabProps> = ({ giftsData }) => {
  const { summary, topGiftSenders, giftHistory } = giftsData;

  return (
    <div className="space-y-6">
      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <Award className="w-3 h-3 text-[#6DF8FB]" />
            Total Diamonds Received
          </span>
          <div className="pt-0.5">
            <DiamondAmount amount={summary.totalDiamonds} size="md" />
          </div>
          <span className="text-[10px] text-slate-400">In this session</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <Gift className="w-3 h-3 text-pink-400" />
            Total Gifts Sent
          </span>
          <div className="text-xl font-black text-white">
            {formatNumber(summary.totalGifts)}
          </div>
          <span className="text-[10px] text-pink-400 font-semibold">Virtual tokens</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <Users className="w-3 h-3 text-purple-400" />
            Unique Senders
          </span>
          <div className="text-xl font-black text-white">
            {formatNumber(summary.uniqueSenders)}
          </div>
          <span className="text-[10px] text-slate-400">Audience contributors</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-amber-400" />
            Avg Gift Value
          </span>
          <div className="text-xl font-black text-amber-300 font-mono">
            {summary.averageGiftValue} 💎
          </div>
          <span className="text-[10px] text-slate-400">Diamonds per gift</span>
        </div>
      </div>

      {/* Two Column Section: Top Senders & Gift Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Top Gift Senders Leaderboard */}
        <div className="lg:col-span-1 rounded-3xl bg-[#1F1142] border border-[#362168] p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-[#362168] pb-3">
            <h3 className="text-xs font-bold text-[#6DF8FB] uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>Top Gift Senders</span>
            </h3>
            <span className="text-[10px] text-slate-400">Leaderboard</span>
          </div>

          <div className="space-y-3">
            {topGiftSenders.map((sender, idx) => {
              const rankColors = [
                "bg-amber-500/20 text-amber-300 border-amber-500/40",
                "bg-slate-400/20 text-slate-200 border-slate-400/40",
                "bg-amber-700/20 text-amber-600 border-amber-700/40",
              ];
              const badgeClass =
                rankColors[idx] || "bg-[#130538] text-slate-400 border-[#362168]";

              return (
                <div
                  key={sender.userId}
                  className="p-3 rounded-2xl bg-[#130538] border border-[#362168] flex items-center justify-between gap-3 hover:border-[#6DF8FB]/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 ${badgeClass}`}
                    >
                      {idx + 1}
                    </span>
                    <img
                      src={getImageUrl(sender.avatar)}
                      alt={sender.name}
                      className="w-9 h-9 rounded-xl object-cover border border-[#362168] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-white text-xs truncate max-w-[110px]">
                        {sender.name}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono truncate max-w-[110px]">
                        @{sender.username}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <DiamondAmount amount={sender.diamondsSent} size="sm" />
                    <div className="text-[10px] text-slate-400 font-mono">
                      {sender.giftsSent} gifts
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Live Gift Transaction Feed */}
        <div className="lg:col-span-2 rounded-3xl bg-[#1F1142] border border-[#362168] p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-[#362168] pb-3">
            <h3 className="text-xs font-bold text-[#6DF8FB] uppercase tracking-wider flex items-center gap-2">
              <Gift className="w-4 h-4" />
              <span>Live Gift Activity Feed</span>
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">
              {giftHistory.length} recorded transfers
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#362168] text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                  <th className="py-2.5 px-3">Gift Item</th>
                  <th className="py-2.5 px-3">Sender</th>
                  <th className="py-2.5 px-3">Quantity</th>
                  <th className="py-2.5 px-3">Total Value</th>
                  <th className="py-2.5 px-3 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#362168]/50 text-slate-300">
                {giftHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-[#130538]/50 transition-colors">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{item.gift.image}</span>
                        <div>
                          <div className="font-bold text-white text-xs">{item.gift.name}</div>
                          <div className="text-[10px] text-slate-400">
                            {item.gift.diamondValue} 💎 each
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3 font-semibold text-white">
                      <div className="flex items-center gap-2">
                        {item.senderAvatar && (
                          <img
                            src={getImageUrl(item.senderAvatar)}
                            alt={item.sender}
                            className="w-6 h-6 rounded-lg object-cover border border-[#362168]"
                          />
                        )}
                        <span>{item.sender}</span>
                      </div>
                    </td>

                    <td className="py-3 px-3 font-mono font-bold text-purple-300">
                      x{item.quantity}
                    </td>

                    <td className="py-3 px-3">
                      <DiamondAmount amount={item.totalDiamonds} size="sm" />
                    </td>

                    <td className="py-3 px-3 text-right text-[11px] text-slate-400 font-mono">
                      <div className="flex items-center justify-end gap-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>{formatDateTime(item.sentAt)}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
