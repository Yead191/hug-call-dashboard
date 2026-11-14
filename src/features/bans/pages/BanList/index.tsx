import React from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { formatDateTime } from "@/lib/date";

const MOCK_BANS = [
  {
    id: "ban-01",
    userName: "David Sterling",
    hugCallId: "HG-339182",
    reason: "Zero-tolerance fraud and hate speech violation",
    enforcedBy: "Sarah Chen",
    enforcedAt: "2026-11-01T15:20:00Z",
    type: "PERMANENT",
  },
  {
    id: "ban-02",
    userName: "CryptoKing99",
    hugCallId: "HG-110293",
    reason: "Unsolicited scam link spam across multiple live rooms",
    enforcedBy: "Alex Rivera",
    enforcedAt: "2026-10-28T18:40:00Z",
    type: "PERMANENT",
  },
];

export const BanListPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Permanent Account Bans"
        description="Records of permanently restricted platform accounts, severe policy breach documentation, and enforcement history."
      />

      <div className="rounded-xl border border-[#362168] bg-[#1F1142] overflow-hidden shadow-xl">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#2A1A50]/70 text-xs font-semibold uppercase tracking-wider text-slate-300 border-b border-[#362168]">
            <tr>
              <th className="py-3 px-4">Banned User</th>
              <th className="py-3 px-4">Violation Details</th>
              <th className="py-3 px-4">Enforcing Officer</th>
              <th className="py-3 px-4">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/50">
            {MOCK_BANS.map((b) => (
              <tr key={b.id} className="hover:bg-[#2A1A50]/30 transition-colors">
                <td className="py-3.5 px-4">
                  <div className="font-semibold text-white">{b.userName}</div>
                  <div className="text-xs font-mono text-slate-400">{b.hugCallId}</div>
                </td>
                <td className="py-3.5 px-4 text-xs text-rose-300 max-w-sm">
                  {b.reason}
                </td>
                <td className="py-3.5 px-4 text-xs font-medium text-slate-300">
                  {b.enforcedBy}
                </td>
                <td className="py-3.5 px-4 text-xs text-slate-400 font-mono">
                  {formatDateTime(b.enforcedAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BanListPage;
