import React from "react";
import { PhoneCall, Clock, CheckCircle2, PhoneMissed, PhoneOff } from "lucide-react";
import { HostCallRecord } from "@/features/shared/types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatDate } from "@/lib/date";

interface HostCallsTabProps {
  calls: HostCallRecord[];
}

export const HostCallsTab: React.FC<HostCallsTabProps> = ({ calls }) => {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs.toString().padStart(2, "0")}s`;
  };

  const getStatusBadge = (status: HostCallRecord["status"]) => {
    switch (status) {
      case "COMPLETED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold text-[10px] uppercase">
            <CheckCircle2 className="w-3 h-3" />
            Completed
          </span>
        );
      case "MISSED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold text-[10px] uppercase">
            <PhoneMissed className="w-3 h-3" />
            Missed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 font-bold text-[10px] uppercase">
            <PhoneOff className="w-3 h-3" />
            Dropped
          </span>
        );
    }
  };

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] overflow-hidden shadow-lg space-y-0">
      <div className="p-5 border-b border-[#362168] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PhoneCall className="w-4 h-4 text-[#6DF8FB]" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Received 1-on-1 Call Records
          </h3>
        </div>
        <span className="text-xs text-slate-400 font-mono">
          {calls.length} Total Connections
        </span>
      </div>

      {calls.length === 0 ? (
        <div className="py-14 text-center text-slate-500 text-xs">
          No live calls logged for this creator yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#362168] bg-[#130538]/60 text-slate-400 font-bold uppercase text-[11px] tracking-wider">
                <th className="py-3 px-4">Caller User</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4">Diamonds Earned</th>
                <th className="py-3 px-4">Connection Status</th>
                <th className="py-3 px-4 text-right">Call Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#362168]/50 text-slate-300">
              {calls.map((call) => (
                <tr key={call.id} className="hover:bg-[#2A1A50]/40 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={call.callerAvatarUrl}
                        alt={call.callerUsername}
                        className="w-8 h-8 rounded-full object-cover border border-[#362168]"
                      />
                      <span className="font-bold text-white font-mono">
                        @{call.callerUsername}
                      </span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 font-mono text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>{formatDuration(call.durationSeconds)}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 font-bold">
                    <DiamondAmount amount={call.earnedDiamonds} />
                  </td>

                  <td className="py-3.5 px-4">
                    {getStatusBadge(call.status)}
                  </td>

                  <td className="py-3.5 px-4 text-right text-slate-400 font-mono text-[11px]">
                    {formatDate(call.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
