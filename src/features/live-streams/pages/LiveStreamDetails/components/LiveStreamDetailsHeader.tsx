import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronRight,
  StopCircle,
  AlertTriangle,
  MessageSquare,
  User,
  Copy,
  Check,
  Radio,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import { LiveStreamEntity } from "../../../types/liveStream.types";
import { formatDateTime } from "@/lib/date";

interface LiveStreamDetailsHeaderProps {
  stream: LiveStreamEntity;
  onTerminate: () => void;
  onIssueWarning: () => void;
  onToggleChat: () => void;
}

export const LiveStreamDetailsHeader: React.FC<LiveStreamDetailsHeaderProps> = ({
  stream,
  onTerminate,
  onIssueWarning,
  onToggleChat,
}) => {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const handleCopyId = () => {
    navigator.clipboard.writeText(stream.id);
    setCopied(true);
    toast.success(`Stream ID ${stream.id} copied!`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-400">
        <Link to="/live-streams" className="hover:text-white transition-colors">
          Live Streams
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
        <span className="text-white font-mono">{stream.id}</span>
      </nav>

      {/* Main Title & Action Buttons Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-3xl bg-[#1F1142] border border-[#362168] shadow-xl">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            {stream.status === "LIVE" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold text-xs shadow-[0_0_12px_rgba(244,63,94,0.3)]">
                <Radio className="w-3 h-3 text-rose-400 animate-pulse" />
                LIVE BROADCAST
              </span>
            )}
            {stream.status === "ENDED" && (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-500/20 border border-slate-500/30 text-slate-300 font-bold text-xs">
                BROADCAST CONCLUDED
              </span>
            )}
            {stream.status === "TERMINATED" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-600/30 border border-rose-500 text-rose-200 font-bold text-xs">
                <StopCircle className="w-3.5 h-3.5" />
                FORCIBLY TERMINATED
              </span>
            )}

            <span className="px-2.5 py-0.5 rounded-lg bg-[#362168] text-slate-200 text-xs font-semibold">
              {stream.category}
            </span>

            <button
              type="button"
              onClick={handleCopyId}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#130538] border border-[#362168] text-slate-400 hover:text-white text-xs font-mono transition-colors cursor-pointer"
              title="Copy ID"
            >
              <span>{stream.id}</span>
              {copied ? (
                <Check className="w-3 h-3 text-emerald-400" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
            </button>
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            {stream.title}
          </h1>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>Started {formatDateTime(stream.startedAt)}</span>
            <span>•</span>
            <span className="text-slate-300">By {stream.host.name} (@{stream.host.username})</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate(`/hosts/${stream.host.id}`)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-purple-300 hover:text-white bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] transition-all cursor-pointer"
          >
            <User className="w-3.5 h-3.5" />
            Host Profile
          </button>

          {stream.status === "LIVE" && (
            <>
              <button
                type="button"
                onClick={onToggleChat}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                  stream.moderation.chatEnabled
                    ? "text-blue-300 hover:text-white bg-blue-500/10 hover:bg-blue-500/20 border-blue-500/30"
                    : "text-amber-300 hover:text-white bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/30"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                {stream.moderation.chatEnabled ? "Disable Chat" : "Enable Chat"}
              </button>

              <button
                type="button"
                onClick={onIssueWarning}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-amber-300 hover:text-white bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 transition-all cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                Issue Warning
              </button>

              <button
                type="button"
                onClick={onTerminate}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-[0_0_15px_rgba(225,29,72,0.35)] transition-all cursor-pointer"
              >
                <StopCircle className="w-3.5 h-3.5" />
                Terminate Stream
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
