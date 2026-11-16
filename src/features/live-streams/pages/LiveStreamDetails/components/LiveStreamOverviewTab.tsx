import React from "react";
import {
  FileText,
  Clock,
  ShieldCheck,
  MessageSquare,
  AlertTriangle,
  Building2,
  User,
} from "lucide-react";
import { LiveStreamEntity } from "../../../types/liveStream.types";
import { formatDateTime } from "@/lib/date";

interface LiveStreamOverviewTabProps {
  stream: LiveStreamEntity;
}

const formatDuration = (seconds: number): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h} hours ${m} minutes`;
  return `${m} minutes`;
};

export const LiveStreamOverviewTab: React.FC<LiveStreamOverviewTabProps> = ({ stream }) => {
  return (
    <div className="space-y-6">
      {/* Stream Description & Category Card */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#1F1142] border border-[#362168] space-y-3">
        <h3 className="text-xs font-bold text-[#6DF8FB] uppercase tracking-wider flex items-center gap-2">
          <FileText className="w-4 h-4" />
          <span>Stream Information & Description</span>
        </h3>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {stream.description || "No specific broadcast description provided by host creator."}
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-slate-400">Category:</span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#130538] border border-[#362168] text-white font-bold text-[11px]">
            {stream.category}
          </span>
          <span className="text-slate-400 ml-2">Affiliation:</span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#130538] border border-[#362168] text-white font-bold text-[11px] inline-flex items-center gap-1">
            {stream.registrationType === "AGENCY" && stream.agency ? (
              <>
                <Building2 className="w-3 h-3 text-pink-400" />
                <span>Agency ({stream.agency.name})</span>
              </>
            ) : (
              <>
                <User className="w-3 h-3 text-purple-400" />
                <span>Individual Host</span>
              </>
            )}
          </span>
        </div>
      </div>

      {/* Broadcast Session Summary & Policy Status */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#1F1142] border border-[#362168] space-y-4">
        <h3 className="text-xs font-bold text-[#6DF8FB] uppercase tracking-wider flex items-center gap-2">
          <ShieldCheck className="w-4 h-4" />
          <span>Session Overview & Moderation Status</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-[#130538] border border-[#362168] space-y-1">
            <span className="text-slate-400 font-medium">Broadcast Start</span>
            <div className="text-sm font-bold text-white font-mono flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#6DF8FB]" />
              <span>{formatDateTime(stream.startedAt)}</span>
            </div>
            <span className="text-[10px] text-slate-500">Session ID: {stream.id}</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#130538] border border-[#362168] space-y-1">
            <span className="text-slate-400 font-medium">Broadcast Duration</span>
            <div className="text-sm font-bold text-white font-mono flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-purple-400" />
              <span>{formatDuration(stream.durationSeconds)}</span>
            </div>
            <span className="text-[10px] text-slate-500">
              {stream.status === "LIVE" ? "Session currently running" : "Session ended"}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#130538] border border-[#362168] space-y-1">
            <span className="text-slate-400 font-medium">Chat Room State</span>
            <div className="text-sm font-bold flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-blue-400" />
              <span className={stream.moderation.chatEnabled ? "text-emerald-400" : "text-rose-400"}>
                {stream.moderation.chatEnabled ? "Audience Chat Active" : "Chat Muted / Disabled"}
              </span>
            </div>
            <span className="text-[10px] text-slate-500">
              {stream.moderation.chatEnabled ? "Viewers can send messages" : "Restricted by admin"}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#130538] border border-[#362168] space-y-1">
            <span className="text-slate-400 font-medium">Report Status</span>
            <div className="text-sm font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span className={stream.totalReports > 0 ? "text-rose-400" : "text-emerald-400"}>
                {stream.totalReports > 0 ? `${stream.totalReports} Flags Submitted` : "Clean (No Flags)"}
              </span>
            </div>
            <span className="text-[10px] text-slate-500">
              {stream.totalReports > 0 ? "Inspect in Reports tab" : "Compliant with safety rules"}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#130538] border border-[#362168] space-y-1">
            <span className="text-slate-400 font-medium">Warnings Issued</span>
            <div className="text-sm font-bold text-white">
              {stream.moderation.warningsIssued} Warning(s)
            </div>
            <span className="text-[10px] text-slate-500">In-stream administrative notices</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#130538] border border-[#362168] space-y-1">
            <span className="text-slate-400 font-medium">Broadcast Status</span>
            <div className="text-sm font-bold text-white uppercase flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  stream.status === "LIVE"
                    ? "bg-emerald-400 animate-pulse"
                    : stream.status === "TERMINATED"
                    ? "bg-rose-500"
                    : "bg-slate-500"
                }`}
              />
              <span>{stream.status}</span>
            </div>
            <span className="text-[10px] text-slate-500">
              {stream.terminationReason || "Normal broadcast state"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
