import React from "react";
import { Link } from "react-router-dom";
import { PhoneCall, Radio, Users, Sparkles } from "lucide-react";
import { ROUTES } from "@/routes/routePaths";
import { useDashboardAccess } from "../useDashboardAccess";

export interface ActivityStats {
  directCalls: number;
  liveStreams: number;
  partyRooms: number;
  onlineUsers: number;
}

export interface PlatformActivityBarProps {
  stats?: Partial<ActivityStats>;
}

export const PlatformActivityBar: React.FC<PlatformActivityBarProps> = ({ stats }) => {
  const access = useDashboardAccess();
  const data = {
    directCalls: stats?.directCalls ?? 821,
    liveStreams: stats?.liveStreams ?? 186,
    partyRooms: stats?.partyRooms ?? 214,
    onlineUsers: stats?.onlineUsers ?? 12843,
  };
  const showCalls = access.liveStreams || access.partyRooms;
  const visibleCount = [showCalls, access.liveStreams, access.partyRooms, access.users].filter(Boolean).length;

  if (visibleCount === 0) return null;

  const columns =
    visibleCount >= 4
      ? "sm:grid-cols-4"
      : visibleCount === 3
        ? "sm:grid-cols-3"
        : "sm:grid-cols-2";

  return (
    <div className="rounded-2xl bg-gradient-to-r from-[#241352] via-[#1F1142] to-[#241352] border border-[#362168] p-4 sm:p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Left Info */}
      <div className="space-y-0.5">
        <h3 className="text-sm sm:text-base font-bold text-white tracking-tight flex items-center gap-2">
          <span>Platform Activity</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </h3>
        <p className="text-xs text-slate-400 font-normal">
          Live stream, party room and activity across the platform.
        </p>
      </div>

      {/* Right Stats Grid */}
      <div className={`grid grid-cols-2 ${columns} gap-3 sm:gap-6 items-center`}>
        {showCalls && (
        <div className="flex items-center gap-3 p-2 rounded-xl bg-[#130538]/50 border border-[#362168]/50">
          <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 shrink-0">
            <PhoneCall className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">
              1/1 Calls
            </span>
            <span className="text-base font-bold text-white leading-tight block">
              {data.directCalls.toLocaleString()}
            </span>
          </div>
        </div>
        )}

        {access.liveStreams && (
        <Link
          to={ROUTES.LIVE_STREAMS}
          className="flex items-center gap-3 p-2 rounded-xl bg-[#130538]/50 hover:bg-[#2A1A50] border border-[#362168]/50 hover:border-[#6DF8FB]/40 transition-all group"
        >
          <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 shrink-0 group-hover:scale-105 transition-transform">
            <Radio className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">
              Live Streams
            </span>
            <span className="text-base font-bold text-white group-hover:text-[#6DF8FB] transition-colors leading-tight block">
              {data.liveStreams.toLocaleString()}
            </span>
          </div>
        </Link>
        )}

        {access.partyRooms && (
        <Link
          to={ROUTES.PARTY_ROOMS}
          className="flex items-center gap-3 p-2 rounded-xl bg-[#130538]/50 hover:bg-[#2A1A50] border border-[#362168]/50 hover:border-[#A78BFA]/40 transition-all group"
        >
          <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 shrink-0 group-hover:scale-105 transition-transform">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">
              Party Rooms
            </span>
            <span className="text-base font-bold text-white group-hover:text-[#A78BFA] transition-colors leading-tight block">
              {data.partyRooms.toLocaleString()}
            </span>
          </div>
        </Link>
        )}

        {access.users && (
        <Link
          to={ROUTES.USERS}
          className="flex items-center gap-3 p-2 rounded-xl bg-[#130538]/50 hover:bg-[#2A1A50] border border-[#362168]/50 hover:border-emerald-400/40 transition-all group"
        >
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0 group-hover:scale-105 transition-transform">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">
              Online Users
            </span>
            <span className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors leading-tight block">
              {data.onlineUsers.toLocaleString()}
            </span>
          </div>
        </Link>
        )}
      </div>
    </div>
  );
};

export default PlatformActivityBar;
