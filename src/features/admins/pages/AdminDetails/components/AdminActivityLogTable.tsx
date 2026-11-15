import React from "react";
import { Activity, ShieldAlert, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { AdminActivityLog } from "../../../types/admin.types";
import { formatDate } from "@/lib/date";

interface AdminActivityLogTableProps {
  activities: AdminActivityLog[];
}

export const AdminActivityLogTable: React.FC<AdminActivityLogTableProps> = ({ activities }) => {
  const getCategoryBadge = (category: AdminActivityLog["category"]) => {
    switch (category) {
      case "SECURITY":
        return "bg-purple-500/20 text-purple-300 border-purple-500/30";
      case "HOST":
        return "bg-pink-500/20 text-pink-300 border-pink-500/30";
      case "FINANCE":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
      case "MODERATION":
        return "bg-amber-500/20 text-amber-300 border-amber-500/30";
      default:
        return "bg-blue-500/20 text-blue-300 border-blue-500/30";
    }
  };

  const getStatusIcon = (status: AdminActivityLog["status"]) => {
    switch (status) {
      case "SUCCESS":
        return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />;
      case "WARNING":
        return <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />;
      case "FAILED":
        return <XCircle className="w-3.5 h-3.5 text-red-400" />;
    }
  };

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-[#362168] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Privileged Action Audit Trail</h3>
            <p className="text-xs text-slate-400">Immutable ledger of platform actions executed by this account</p>
          </div>
        </div>
        <span className="text-xs font-bold text-slate-400">
          {activities.length} Recorded Actions
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#362168] text-slate-400 uppercase font-semibold">
              <th className="py-2.5 px-3">Action</th>
              <th className="py-2.5 px-3">Category</th>
              <th className="py-2.5 px-3">Description / Target</th>
              <th className="py-2.5 px-3">Origin IP</th>
              <th className="py-2.5 px-3">Time</th>
              <th className="py-2.5 px-3 text-right">Result</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/50 text-slate-300">
            {activities.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center space-y-1">
                    <ShieldAlert className="w-6 h-6 text-slate-500" />
                    <p className="text-xs font-bold text-slate-400">No activity logs recorded yet</p>
                  </div>
                </td>
              </tr>
            ) : (
              activities.map((act) => (
                <tr key={act.id} className="hover:bg-[#2A1A50]/30 transition-colors">
                  <td className="py-3 px-3 font-bold text-white">{act.action}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${getCategoryBadge(
                        act.category
                      )}`}
                    >
                      {act.category}
                    </span>
                  </td>
                  <td className="py-3 px-3 max-w-sm">
                    <div>{act.description}</div>
                    {act.targetName && (
                      <span className="text-[11px] text-[#6DF8FB] font-medium">
                        Target: {act.targetName}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-400">
                    {act.ipAddress}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap text-slate-400">
                    {formatDate(act.timestamp)}
                  </td>
                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 font-bold">
                      {getStatusIcon(act.status)}
                      <span
                        className={
                          act.status === "SUCCESS"
                            ? "text-emerald-400"
                            : act.status === "WARNING"
                            ? "text-amber-400"
                            : "text-red-400"
                        }
                      >
                        {act.status}
                      </span>
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
