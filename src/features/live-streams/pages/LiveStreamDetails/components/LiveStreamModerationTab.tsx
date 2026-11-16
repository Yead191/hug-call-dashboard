import React from "react";
import {
  ShieldAlert,
  MessageSquare,
  AlertTriangle,
  StopCircle,
  Play,
  Clock,
  UserCheck,
} from "lucide-react";
import { LiveStreamEntity } from "../../../types/liveStream.types";
import { formatDateTime } from "@/lib/date";

interface LiveStreamModerationTabProps {
  stream: LiveStreamEntity;
  onToggleChat: () => void;
  onOpenWarning: () => void;
  onOpenTerminate: () => void;
}

export const LiveStreamModerationTab: React.FC<LiveStreamModerationTabProps> = ({
  stream,
  onToggleChat,
  onOpenWarning,
  onOpenTerminate,
}) => {
  const actions = stream.moderation.actions || [];

  return (
    <div className="space-y-6">
      {/* Quick Moderation Console */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Chat Control */}
        <div className="p-5 rounded-3xl bg-[#1F1142] border border-[#362168] flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-[#6DF8FB]" />
              <span>Live Room Chat</span>
            </div>
            <p className="text-[11px] text-slate-400">
              {stream.moderation.chatEnabled ? "Audience can post messages" : "Chat room is muted"}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleChat}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              stream.moderation.chatEnabled
                ? "bg-rose-500/15 border-rose-500/30 text-rose-300 hover:bg-rose-500/25"
                : "bg-emerald-500/15 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25"
            }`}
          >
            {stream.moderation.chatEnabled ? "Mute Chat" : "Enable Chat"}
          </button>
        </div>

        {/* Warnings Counter */}
        <div className="p-5 rounded-3xl bg-[#1F1142] border border-[#362168] flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Warnings Dispatched</span>
            </div>
            <p className="text-[11px] text-slate-400">
              {stream.moderation.warningsIssued} penalty notices issued
            </p>
          </div>
          {stream.status === "LIVE" && (
            <button
              type="button"
              onClick={onOpenWarning}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-xs font-bold text-amber-300 transition-all cursor-pointer"
            >
              Warn Host
            </button>
          )}
        </div>

        {/* Stream Termination Action */}
        <div className="p-5 rounded-3xl bg-[#1F1142] border border-[#362168] flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <StopCircle className="w-4 h-4 text-rose-400" />
              <span>Broadcast Sever</span>
            </div>
            <p className="text-[11px] text-slate-400">
              {stream.status === "LIVE" ? "Immediate emergency termination" : "Session closed"}
            </p>
          </div>
          {stream.status === "LIVE" && (
            <button
              type="button"
              onClick={onOpenTerminate}
              className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white transition-all cursor-pointer"
            >
              Terminate
            </button>
          )}
        </div>
      </div>

      {/* Moderation Intervention Audit Trail */}
      <div className="rounded-3xl bg-[#1F1142] border border-[#362168] p-5 sm:p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-[#362168] pb-3">
          <div>
            <h3 className="text-xs font-bold text-[#6DF8FB] uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              <span>Session Moderation Audit History</span>
            </h3>
            <p className="text-xs text-slate-400">
              Complete chronological audit trail of all safety interventions and status milestones.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Timeline Event: Broadcast Started */}
          <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#130538] border border-[#362168]">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Play className="w-4 h-4 fill-emerald-400" />
            </div>
            <div className="space-y-1 flex-1">
              <div className="flex items-center justify-between">
                <div className="font-bold text-white text-xs">Broadcast Session Initiated</div>
                <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-500" />
                  <span>{formatDateTime(stream.startedAt)}</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                Host @{stream.host.username} opened room "{stream.title}" via mobile streaming client.
              </p>
            </div>
          </div>

          {/* Recorded Moderation Actions */}
          {actions.map((act) => {
            const isWarn = act.type === "WARNING";
            const isTerm = act.type === "TERMINATE";
            return (
              <div
                key={act.id}
                className={`flex items-start gap-4 p-4 rounded-2xl border ${
                  isTerm
                    ? "bg-rose-500/10 border-rose-500/30"
                    : isWarn
                    ? "bg-amber-500/10 border-amber-500/30"
                    : "bg-[#130538] border-[#362168]"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                    isTerm
                      ? "bg-rose-500/20 border-rose-500/40 text-rose-300"
                      : isWarn
                      ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                      : "bg-[#2A1A50] border-[#362168] text-[#6DF8FB]"
                  }`}
                >
                  {isTerm ? (
                    <StopCircle className="w-4 h-4" />
                  ) : isWarn ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : (
                    <MessageSquare className="w-4 h-4" />
                  )}
                </div>

                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-white text-xs flex items-center gap-2">
                      <span>{act.type}</span>
                      {act.reason && (
                        <span className="px-2 py-0.2 rounded bg-black/40 text-[10px] text-slate-300 font-mono">
                          {act.reason}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>{formatDateTime(act.performedAt)}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-200">{act.description}</p>

                  <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono pt-0.5">
                    <UserCheck className="w-3 h-3 text-slate-500" />
                    <span>Enforced by: {act.performedBy}</span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* If ended normally */}
          {stream.status === "ENDED" && stream.endedAt && (
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#130538] border border-[#362168]">
              <div className="w-8 h-8 rounded-xl bg-slate-500/15 border border-slate-500/30 flex items-center justify-center text-slate-400 shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div className="space-y-1 flex-1">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-white text-xs">Broadcast Closed Normally</div>
                  <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-500" />
                    <span>{formatDateTime(stream.endedAt)}</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  Host voluntarily closed the broadcast after {Math.floor(stream.durationSeconds / 60)} minutes.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
