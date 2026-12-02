import React from "react";
import { PhoneCall, Clock, CheckCircle2, PhoneOff, AlertCircle } from "lucide-react";
import { UserCallRecord } from "../../../types/user.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatDate } from "@/lib/date";

interface UserCallsTabProps {
  calls: UserCallRecord[];
}

export const UserCallsTab: React.FC<UserCallsTabProps> = ({ calls }) => {
  const formatDuration = (seconds: number) => {
    if (seconds <= 0) return "0s";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  };

  const totalDiamondsSpent = calls.reduce((acc, c) => acc + c.diamondsSpent, 0);
  const totalSeconds = calls.reduce((acc, c) => acc + c.durationSeconds, 0);

  return (
    <div className="space-y-4">
      {/* Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
              Recorded Calls
            </div>
            <div className="text-xl font-bold text-white mt-0.5">{calls.length} Sessions</div>
          </div>
          <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
            <PhoneCall className="w-4 h-4 text-blue-400" />
          </div>
        </div>

        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
              Total Airtime
            </div>
            <div className="text-xl font-bold text-white mt-0.5">
              {formatDuration(totalSeconds)}
            </div>
          </div>
          <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
            <Clock className="w-4 h-4 text-purple-400" />
          </div>
        </div>

        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
              Diamonds Spent
            </div>
            <div className="mt-1">
              <DiamondAmount amount={totalDiamondsSpent} size="md" />
            </div>
          </div>
          <div className="w-8 h-8 rounded-xl bg-[#6DF8FB]/10 border border-[#6DF8FB]/20 flex items-center justify-center">
            <img src="/images/diamond.png" alt="" className="w-4 h-4 object-contain" />
          </div>
        </div>
      </div>

      {/* Calls Table */}
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#362168] bg-[#130538]/70 text-slate-400 font-bold uppercase text-[11px] tracking-wider select-none">
                <th className="py-3.5 px-4">Host Creator</th>
                <th className="py-3.5 px-4">Host Code</th>
                <th className="py-3.5 px-4">Duration</th>
                <th className="py-3.5 px-4">Diamonds Charged</th>
                <th className="py-3.5 px-4">Call Status</th>
                <th className="py-3.5 px-4">Date & Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#362168]/50">
              {calls.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No calls recorded for this user yet.
                  </td>
                </tr>
              ) : (
                calls.map((call) => (
                  <tr key={call.id} className="hover:bg-[#251552]/70 transition-colors">
                    {/* Host Info */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={call.hostprofile}
                          alt={call.hostName}
                          className="w-8 h-8 rounded-full object-cover border border-[#362168]"
                        />
                        <div>
                          <div className="font-bold text-white">{call.hostName}</div>
                          <div className="text-[11px] text-slate-400">@{call.hostUsername}</div>
                        </div>
                      </div>
                    </td>

                    {/* Host Code */}
                    <td className="py-3 px-4 font-mono text-[11px] text-[#6DF8FB]">
                      {call.hostCode}
                    </td>

                    {/* Duration */}
                    <td className="py-3 px-4 font-semibold text-slate-200">
                      {formatDuration(call.durationSeconds)}
                    </td>

                    {/* Diamonds Charged */}
                    <td className="py-3 px-4">
                      {call.diamondsSpent > 0 ? (
                        <DiamondAmount amount={call.diamondsSpent} size="sm" />
                      ) : (
                        <span className="text-slate-500 font-mono">0</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      {call.status === "COMPLETED" && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          <CheckCircle2 className="w-3 h-3" />
                          Completed
                        </span>
                      )}
                      {call.status === "MISSED" && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-500/15 text-slate-400 border border-slate-500/30">
                          <PhoneOff className="w-3 h-3" />
                          Missed
                        </span>
                      )}
                      {call.status === "DROPPED" && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                          <AlertCircle className="w-3 h-3" />
                          Dropped
                        </span>
                      )}
                    </td>

                    {/* Date */}
                    <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                      {formatDate(call.startedAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
