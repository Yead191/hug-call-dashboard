import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatDiamonds } from "@/lib/formatters";

const MOCK_AGENCY_HOSTS = [
  {
    id: "hst-01",
    fullName: "Aria Thorne",
    username: "ariathorne",
    contractTier: "Tier 1 (Senior Creator)",
    liveStatus: "ONLINE",
    streamsThisMonth: 28,
    diamondsEarned: 124500,
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: "hst-03",
    fullName: "Chloe Zhang",
    username: "chloez",
    contractTier: "Tier 1 (Senior Creator)",
    liveStatus: "ONLINE",
    streamsThisMonth: 42,
    diamondsEarned: 245000,
    avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: "hst-07",
    fullName: "Maya Lin",
    username: "mayalin_live",
    contractTier: "Star Performer",
    liveStatus: "ONLINE",
    streamsThisMonth: 54,
    diamondsEarned: 310000,
    avatarUrl: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80",
  },
];

export const AgencyHostListPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Roster Management: ${user?.agencyName || "Agency"}`}
        description="Monitor signed agency creators, live streaming milestones, performance quotas, and revenue shares."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {MOCK_AGENCY_HOSTS.map((host) => (
          <div
            key={host.id}
            className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-4 hover:border-[#6DF8FB]/40 transition-all"
          >
            <div className="flex items-center gap-3">
              <img
                src={host.avatarUrl}
                alt={host.fullName}
                className="w-12 h-12 rounded-full object-cover border border-[#362168]"
              />
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-white">{host.fullName}</h4>
                <p className="text-xs text-slate-400">@{host.username}</p>
                <span className="text-[10px] font-semibold text-[#A78BFA]">
                  {host.contractTier}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#130538] border border-[#362168] space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Broadcasts (MTD):</span>
                <span className="font-bold text-white">{host.streamsThisMonth} streams</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Diamonds Generated:</span>
                <span className="font-bold text-[#6DF8FB]">
                  {formatDiamonds(host.diamondsEarned)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <StatusBadge status={host.liveStatus} />
              <button
                type="button"
                className="text-xs text-[#6DF8FB] hover:underline cursor-pointer font-medium"
              >
                View Analytics &rsaquo;
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AgencyHostListPage;
