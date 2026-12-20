import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Search, UserPlus, Users, ArrowUpRight } from "lucide-react";
import { HostEntity, HostAccountStatus } from "@/features/shared/types";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatDate } from "@/lib/date";
import { getImageUrl } from "@/lib/getImageUrl";

interface AgencyHostsTabProps {
  agencyId: string;
  agencyName: string;
  hosts: HostEntity[];
  onAddHost: () => void;
}

export const AgencyHostsTab: React.FC<AgencyHostsTabProps> = ({ agencyName, hosts, onAddHost }) => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const filteredHosts = useMemo(() => {
    return hosts.filter((host) => {
      const matchSearch =
        search.trim() === "" ||
        host.fullName.toLowerCase().includes(search.toLowerCase()) ||
        host.username.toLowerCase().includes(search.toLowerCase()) ||
        host.hostCode.toLowerCase().includes(search.toLowerCase());

      const matchStatus = statusFilter === "ALL" || host.accountStatus === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [hosts, search, statusFilter]);

  return (
    <div className="space-y-4">
      {/* Search & Actions Bar */}
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-md">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search hosts by name, code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2 text-xs bg-[#130538] border border-[#362168] focus:border-[#6DF8FB] rounded-xl text-white placeholder-slate-500 focus:outline-none transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {(["ALL", "active", "pending", "suspended", "banned"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer capitalize shrink-0 ${
                  statusFilter === st
                    ? "bg-[#6DF8FB] text-[#130538]"
                    : "bg-[#130538] text-slate-400 hover:text-white border border-[#362168]"
                }`}
              >
                {st === "ALL" ? `All (${hosts.length})` : st}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onAddHost}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-xl transition-all cursor-pointer shadow-md shrink-0"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Add Host to Agency
        </button>
      </div>

      {/* Hosts Table */}
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] overflow-hidden shadow-lg">
        {filteredHosts.length === 0 ? (
          <div className="py-14 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#130538] border border-[#362168] flex items-center justify-center mx-auto text-slate-500">
              <Users className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-300">No hosts found for {agencyName}</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {search || statusFilter !== "ALL"
                ? "Try adjusting your search criteria or filter options."
                : "This agency currently has no creators registered. Click 'Add Host' above to assign a creator."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#362168] bg-[#130538]/60 text-slate-400 font-bold uppercase text-[11px] tracking-wider">
                  <th className="py-3.5 px-4">Host</th>
                  <th className="py-3.5 px-4">Level</th>
                  <th className="py-3.5 px-4">Total Earnings</th>
                  <th className="py-3.5 px-4">Available Balance</th>
                  <th className="py-3.5 px-4">Verification</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Joined</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#362168]/50 text-slate-300">
                {filteredHosts.map((host) => (
                  <tr
                    key={host.id}
                    onClick={() => navigate(`/hosts/${host.id}`)}
                    className="hover:bg-[#2A1A50]/40 transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={getImageUrl(host.profile)}
                          alt={host.fullName}
                          className="w-9 h-9 rounded-xl object-cover border border-[#362168]"
                        />
                        <div>
                          <div className="font-bold text-white group-hover:text-[#6DF8FB] transition-colors">
                            {host.fullName}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            @{host.username} • {host.hostCode}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#A78BFA]">Lvl {host.level}</td>
                    <td className="py-3.5 px-4">
                      <DiamondAmount amount={host.totalEarningDiamonds} />
                    </td>
                    <td className="py-3.5 px-4">
                      <DiamondAmount amount={host.availableBalanceDiamonds} />
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={host.verificationStatus} />
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={host.accountStatus as HostAccountStatus} />
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                      {formatDate(host.joinedAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => navigate(`/hosts/${host.id}`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#6DF8FB] hover:text-white bg-[#6DF8FB]/10 hover:bg-[#6DF8FB]/20 rounded-lg transition-colors cursor-pointer"
                      >
                        <span>View</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
