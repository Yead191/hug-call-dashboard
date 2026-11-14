import React, { useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { SearchInput } from "@/components/common/SearchInput";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatDiamonds, formatNumber } from "@/lib/formatters";

const MOCK_HOSTS = [
  {
    id: "hst-01",
    fullName: "Aria Thorne",
    username: "ariathorne",
    agencyName: "Royal Stars Media",
    verificationStatus: "VERIFIED",
    liveStatus: "ONLINE",
    totalStreams: 148,
    diamondsEarned: 124500,
    followers: 48900,
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: "hst-02",
    fullName: "Liam Vance",
    username: "liamvance",
    agencyName: "Apex Talent Network",
    verificationStatus: "VERIFIED",
    liveStatus: "OFFLINE",
    totalStreams: 92,
    diamondsEarned: 89000,
    followers: 24100,
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: "hst-03",
    fullName: "Chloe Zhang",
    username: "chloez",
    agencyName: "Royal Stars Media",
    verificationStatus: "VERIFIED",
    liveStatus: "ONLINE",
    totalStreams: 210,
    diamondsEarned: 245000,
    followers: 82000,
    avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: "hst-04",
    fullName: "Sophia Martinez",
    username: "sophiam",
    agencyName: "Nova Live Creators",
    verificationStatus: "VERIFIED",
    liveStatus: "ONLINE",
    totalStreams: 135,
    diamondsEarned: 175000,
    followers: 39500,
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: "hst-05",
    fullName: "Maya Lin",
    username: "mayalin_live",
    agencyName: "Royal Stars Media",
    verificationStatus: "VERIFIED",
    liveStatus: "ONLINE",
    totalStreams: 320,
    diamondsEarned: 310000,
    followers: 120500,
    avatarUrl: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80",
  },
];

export const HostListPage: React.FC = () => {
  const [search, setSearch] = useState("");

  const filtered = MOCK_HOSTS.filter(
    (h) =>
      h.fullName.toLowerCase().includes(search.toLowerCase()) ||
      h.username.toLowerCase().includes(search.toLowerCase()) ||
      h.agencyName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Host Directory"
        description="Comprehensive directory of official verified streaming creators, agency affiliations, and metrics."
      />

      <div className="p-4 rounded-xl bg-[#1F1142] border border-[#362168] flex items-center justify-between">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search creators by name, agency..."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((host) => (
          <div
            key={host.id}
            className="rounded-xl bg-[#1F1142] border border-[#362168] p-5 shadow-lg flex items-start gap-4 hover:border-[#6DF8FB]/40 transition-all"
          >
            <div className="relative">
              <img
                src={host.avatarUrl}
                alt={host.fullName}
                className="w-12 h-12 rounded-full object-cover border border-[#362168]"
              />
              {host.liveStatus === "ONLINE" && (
                <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-[#6DF8FB] ring-2 ring-[#1F1142]" />
              )}
            </div>

            <div className="flex-1 space-y-1.5 min-w-0">
              <div className="flex items-center justify-between gap-1">
                <h4 className="text-sm font-bold text-white truncate">
                  {host.fullName}
                </h4>
                <StatusBadge status={host.liveStatus} />
              </div>

              <p className="text-xs text-slate-400">
                @{host.username} •{" "}
                <span className="text-[#A78BFA] font-medium">{host.agencyName}</span>
              </p>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#362168] text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Diamonds</span>
                  <span className="font-bold text-[#6DF8FB]">
                    {formatDiamonds(host.diamondsEarned)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Followers</span>
                  <span className="font-bold text-white">
                    {formatNumber(host.followers)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HostListPage;
