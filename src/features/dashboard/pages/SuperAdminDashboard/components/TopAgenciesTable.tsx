import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Building2 } from "lucide-react";
import { ROUTES } from "@/routes/routePaths";

export interface TopAgencyRow {
  rank: number;
  id: string;
  name: string;
  avatar: string;
  totalHosts: number;
  totalEarnings: number;
  commissionRate: string;
  status: "ACTIVE" | "PENDING";
}

const DEFAULT_TOP_AGENCIES: TopAgencyRow[] = [
  {
    rank: 1,
    id: "agn-1",
    name: "Star Agency",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
    totalHosts: 124,
    totalEarnings: 18542,
    commissionRate: "10%",
    status: "ACTIVE",
  },
  {
    rank: 2,
    id: "agn-2",
    name: "Dream Team",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
    totalHosts: 98,
    totalEarnings: 12687,
    commissionRate: "10%",
    status: "ACTIVE",
  },
  {
    rank: 3,
    id: "agn-3",
    name: "Royal Talent",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80",
    totalHosts: 76,
    totalEarnings: 9843,
    commissionRate: "9%",
    status: "ACTIVE",
  },
  {
    rank: 4,
    id: "agn-4",
    name: "Galaxy Models",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80",
    totalHosts: 65,
    totalEarnings: 7214,
    commissionRate: "8%",
    status: "ACTIVE",
  },
  {
    rank: 5,
    id: "agn-5",
    name: "Bright Stars",
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=80",
    totalHosts: 52,
    totalEarnings: 5672,
    commissionRate: "5%",
    status: "ACTIVE",
  },
];

export const TopAgenciesTable: React.FC = () => {
  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return (
          <span className="w-5 h-5 rounded-full bg-amber-400/20 text-amber-400 border border-amber-400/40 inline-flex items-center justify-center font-bold text-[10px]">
            1
          </span>
        );
      case 2:
        return (
          <span className="w-5 h-5 rounded-full bg-slate-300/20 text-slate-300 border border-slate-300/40 inline-flex items-center justify-center font-bold text-[10px]">
            2
          </span>
        );
      case 3:
        return (
          <span className="w-5 h-5 rounded-full bg-amber-600/20 text-amber-500 border border-amber-600/40 inline-flex items-center justify-center font-bold text-[10px]">
            3
          </span>
        );
      default:
        return <span className="text-slate-400 font-semibold pl-1">{rank}</span>;
    }
  };

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 sm:p-6 shadow-xl flex flex-col justify-between space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-[#362168]/50">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#6DF8FB]" />
            Top Agencies
          </h2>
          <p className="text-xs text-slate-400">
            Highest earning agency partner networks this month
          </p>
        </div>

        <Link
          to={ROUTES.AGENCIES}
          className="text-xs text-[#6DF8FB] hover:underline font-semibold inline-flex items-center gap-1"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-slate-400 font-semibold border-b border-[#362168]/50">
            <tr>
              <th className="py-2.5 px-2 w-8">#</th>
              <th className="py-2.5 px-3">Agency Name</th>
              <th className="py-2.5 px-3 text-center">Total Hosts</th>
              <th className="py-2.5 px-3 text-right">Total Earnings</th>
              <th className="py-2.5 px-3 text-center">Commission</th>
              <th className="py-2.5 px-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/40 text-slate-200">
            {DEFAULT_TOP_AGENCIES.map((agency) => (
              <tr
                key={agency.id}
                className="hover:bg-[#2A1A50]/40 transition-colors group"
              >
                {/* Rank */}
                <td className="py-3 px-2 font-bold">{getRankBadge(agency.rank)}</td>

                {/* Name & Avatar */}
                <td className="py-3 px-3">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={agency.avatar}
                      alt={agency.name}
                      className="w-7 h-7 rounded-full object-cover border border-[#362168] shrink-0"
                    />
                    <span className="font-bold text-white group-hover:text-[#6DF8FB] transition-colors truncate">
                      {agency.name}
                    </span>
                  </div>
                </td>

                {/* Hosts */}
                <td className="py-3 px-3 text-center font-semibold text-slate-300">
                  {agency.totalHosts}
                </td>

                {/* Earnings */}
                <td className="py-3 px-3 text-right font-bold text-white">
                  ৳{agency.totalEarnings.toLocaleString()}
                </td>

                {/* Commission */}
                <td className="py-3 px-3 text-center font-semibold text-[#A78BFA]">
                  {agency.commissionRate}
                </td>

                {/* Status */}
                <td className="py-3 px-3 text-right">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Active
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TopAgenciesTable;
