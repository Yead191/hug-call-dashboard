import React from "react";
import {
  Clock,
  Mic,
  MicOff,
  UserCheck,
  UserX,
  AlertTriangle,
  Gift,
  StopCircle,
  MessageSquare,
  Activity,
} from "lucide-react";
import { PartyRoomActivityLog } from "../../../types/partyRoom.types";

interface PartyRoomActivityTabProps {
  logs: PartyRoomActivityLog[];
}

export const PartyRoomActivityTab: React.FC<PartyRoomActivityTabProps> = ({
  logs,
}) => {
  const getLogIcon = (type: PartyRoomActivityLog["type"]) => {
    switch (type) {
      case "ROOM_CREATED":
        return <Activity className="w-3.5 h-3.5 text-[#6DF8FB]" />;
      case "TOOK_SEAT":
        return <Mic className="w-3.5 h-3.5 text-emerald-400" />;
      case "LEFT_SEAT":
        return <UserCheck className="w-3.5 h-3.5 text-slate-400" />;
      case "MIC_MUTED_BY_ADMIN":
        return <MicOff className="w-3.5 h-3.5 text-rose-400" />;
      case "KICKED_FROM_SEAT":
      case "KICKED_FROM_ROOM":
        return <UserX className="w-3.5 h-3.5 text-rose-400" />;
      case "WARNING_ISSUED":
        return <AlertTriangle className="w-3.5 h-3.5 text-yellow-400" />;
      case "CHAT_MUTED":
        return <MessageSquare className="w-3.5 h-3.5 text-amber-400" />;
      case "GIFT_SENT":
        return <Gift className="w-3.5 h-3.5 text-[#FF8C42]" />;
      case "ROOM_CLOSED":
        return <StopCircle className="w-3.5 h-3.5 text-red-400" />;
      default:
        return <Clock className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  if (logs.length === 0) {
    return (
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-12 text-center shadow-xl">
        <Activity className="w-8 h-8 text-slate-500 mx-auto mb-2" />
        <h4 className="text-sm font-bold text-white">No Activity Logged</h4>
        <p className="text-xs text-slate-400">
          Session events will appear in this timeline as participants interact.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-[#362168] pb-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#6DF8FB]" />
          <h3 className="text-sm font-bold text-white">
            Audit Trail & Event Timeline
          </h3>
        </div>
        <span className="text-xs text-slate-400">
          {logs.length} logged actions
        </span>
      </div>

      <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#362168]">
        {logs.map((log) => (
          <div key={log.id} className="relative group">
            {/* Timeline Node Icon */}
            <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-[#130538] border border-[#362168] flex items-center justify-center">
              {getLogIcon(log.type)}
            </div>

            {/* Event Content */}
            <div className="p-3 rounded-xl bg-[#130538] border border-[#362168] hover:border-[#6DF8FB]/30 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs text-slate-200 font-medium">
                  {log.description}
                </p>
                <span className="text-[10px] text-slate-400 whitespace-nowrap">
                  {new Date(log.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>

              {log.performedBy && (
                <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-500">
                  <span>Actor:</span>
                  <span className="text-purple-300 font-semibold">
                    {log.performedBy}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
