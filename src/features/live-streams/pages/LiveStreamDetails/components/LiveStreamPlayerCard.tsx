import React from "react";
import {
  Radio,
  Users,
  Award,
  ShieldAlert,
  Maximize2,
  Volume2,
  Settings,
  MessageSquare,
} from "lucide-react";
import { LiveStreamEntity } from "../../../types/liveStream.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatNumber } from "@/lib/formatters";

interface LiveStreamPlayerCardProps {
  stream: LiveStreamEntity;
}

export const LiveStreamPlayerCard: React.FC<LiveStreamPlayerCardProps> = ({ stream }) => {
  return (
    <div className="relative rounded-3xl bg-[#0d0325] border border-[#362168] overflow-hidden shadow-2xl flex flex-col group">
      {/* Video Container Aspect Ratio */}
      <div className="relative aspect-video w-full bg-black overflow-hidden flex items-center justify-center">
        {/* Background Stream Thumbnail / Video Frame */}
        <img
          src={stream.thumbnail}
          alt={stream.title}
          className="w-full h-full object-cover filter brightness-75 group-hover:scale-105 transition-transform duration-700"
        />

        {/* Ambient Gradient Shadows */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/80 pointer-events-none" />

        {/* Top Floating Telemetry Overlay */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
          <div className="flex items-center gap-2">
            {stream.status === "LIVE" ? (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-black shadow-[0_0_15px_rgba(225,29,72,0.6)]">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                <span>LIVE</span>
              </div>
            ) : (
              <div className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-slate-300 text-xs font-bold border border-white/10">
                {stream.status}
              </div>
            )}

            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-bold border border-white/10">
              <Users className="w-3.5 h-3.5 text-[#6DF8FB]" />
              <span>{formatNumber(stream.currentViewers)}</span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[#6DF8FB] text-xs font-bold border border-white/10">
              <DiamondAmount amount={stream.diamondsReceived} />
            </div>
          </div>

          {/* Top Right Badges */}
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-[11px] font-bold text-slate-300 border border-white/10">
              {stream.category}
            </span>
          </div>
        </div>

        {/* Bottom Stream Bar Overlay */}
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 z-10">
          <div className="space-y-1 max-w-md">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-[#6DF8FB] text-[#130538] text-[10px] font-black uppercase">
                {stream.category}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md ${
                  stream.moderation.chatEnabled
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                }`}
              >
                <MessageSquare className="w-2.5 h-2.5" />
                {stream.moderation.chatEnabled ? "Chat Active" : "Chat Muted"}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white drop-shadow-md line-clamp-1">
              {stream.title}
            </h2>
          </div>

          {/* Media Player Mock Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 backdrop-blur-md text-white flex items-center justify-center border border-white/10 transition-colors"
              title="Volume"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 backdrop-blur-md text-white flex items-center justify-center border border-white/10 transition-colors"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 backdrop-blur-md text-white flex items-center justify-center border border-white/10 transition-colors"
              title="Fullscreen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Terminated State Overlay */}
        {stream.status === "TERMINATED" && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20 space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white tracking-wide">
                BROADCAST TERMINATED BY SAFETY MODERATION
              </h3>
              <p className="text-xs text-rose-300 max-w-md font-mono">
                Reason: {stream.terminationReason || "Community Guideline Violation"}
              </p>
            </div>
            <p className="text-[11px] text-slate-400 max-w-sm">
              The live stream feed was severed by administrative intervention and audience access has been revoked.
            </p>
          </div>
        )}

        {/* Ended State Overlay */}
        {stream.status === "ENDED" && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20 space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">BROADCAST CONCLUDED</h3>
            <p className="text-xs text-slate-400">
              Host closed this streaming session. Complete analytics and telemetry are preserved below.
            </p>
          </div>
        )}
      </div>

      {/* Under-Player Live Status Bar */}
      <div className="p-4 bg-[#130538] border-t border-[#362168] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-300">
          <span className="text-slate-400">Stream ID:</span>
          <span className="font-mono font-bold text-white">{stream.id}</span>
          <span className="text-slate-600">•</span>
          <span className="text-slate-400">Creator:</span>
          <span className="font-bold text-[#6DF8FB]">@{stream.host.username}</span>
        </div>

        <div className="flex items-center gap-4 text-slate-300 text-xs">
          <span>
            Peak Audience: <strong className="text-white font-mono">{formatNumber(stream.peakViewers)}</strong>
          </span>
          <span>
            Unique Viewers: <strong className="text-white font-mono">{formatNumber(stream.statistics.totalUniqueViewers)}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
