import React from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { formatDateTime } from "@/lib/date";

const MOCK_SUSPENSIONS = [
  {
    id: "sus-01",
    userName: "Marcus Holloway",
    hugCallId: "HG-129384",
    reason: "Suspended 7 days for verbal altercation in public chat",
    duration: "7 Days",
    expiresAt: "2026-11-19T10:00:00Z",
    enforcedBy: "Sarah Chen",
  },
];

export const SuspensionListPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Temporary Account Suspensions"
        description="Active temporary restrictions, cooling-off periods, and disciplinary suspension logs."
      />

      <div className="rounded-xl border border-[#362168] bg-[#1F1142] overflow-hidden shadow-xl">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#2A1A50]/70 text-xs font-semibold uppercase tracking-wider text-slate-300 border-b border-[#362168]">
            <tr>
              <th className="py-3 px-4">Suspended User</th>
              <th className="py-3 px-4">Restriction Reason</th>
              <th className="py-3 px-4">Duration & Expiry</th>
              <th className="py-3 px-4">Moderator</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/50">
            {MOCK_SUSPENSIONS.map((s) => (
              <tr key={s.id} className="hover:bg-[#2A1A50]/30 transition-colors">
                <td className="py-3.5 px-4">
                  <div className="font-semibold text-white">{s.userName}</div>
                  <div className="text-xs font-mono text-slate-400">{s.hugCallId}</div>
                </td>
                <td className="py-3.5 px-4 text-xs text-amber-300">
                  {s.reason}
                </td>
                <td className="py-3.5 px-4 text-xs text-slate-300">
                  <span className="font-bold text-white">{s.duration}</span>
                  <div className="text-slate-400 text-[11px]">
                    Expires: {formatDateTime(s.expiresAt)}
                  </div>
                </td>
                <td className="py-3.5 px-4 text-xs font-medium text-slate-300">
                  {s.enforcedBy}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SuspensionListPage;
