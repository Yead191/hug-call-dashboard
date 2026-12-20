import React from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  User,
  Building2,
  ExternalLink,
  Award,
} from "lucide-react";
import { PartyRoomHost } from "../../../types/partyRoom.types";
import { formatNumber } from "@/lib/formatters";
import { getImageUrl } from "@/lib/getImageUrl";

interface PartyRoomHostCardProps {
  host: PartyRoomHost;
}

export const PartyRoomHostCard: React.FC<PartyRoomHostCardProps> = ({
  host,
}) => {
  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-[#362168] pb-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <User className="w-4 h-4 text-purple-400" />
          <span>Host Information</span>
        </h3>
        <Link
          to={`/hosts/${host.id}`}
          className="text-xs text-[#6DF8FB] hover:underline flex items-center gap-1 font-semibold"
        >
          <span>View Profile</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <img
            src={getImageUrl(host.avatar)}
            alt={host.name}
            className="w-14 h-14 rounded-2xl object-cover border-2 border-purple-500/40 shadow-lg"
          />
          {host.verificationStatus === "approved" && (
            <div
              className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#130538] flex items-center justify-center text-[#6DF8FB]"
              title="Verified Host"
            >
              <BadgeCheck className="w-4 h-4" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h4 className="font-bold text-white text-base truncate">
              {host.name}
            </h4>
          </div>
          <p className="text-xs text-slate-400">@{host.username}</p>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-[10px] font-mono text-purple-300 px-1.5 py-0.5 rounded bg-[#130538] border border-[#362168]">
              {host.hostCode || host.id}
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-bold uppercase">
              {host.accountStatus}
            </span>
          </div>
        </div>
      </div>

      {/* Agency & Performance */}
      <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
        <div className="p-2.5 rounded-xl bg-[#130538] border border-[#362168]">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">
            Agency Affiliation
          </span>
          <div className="mt-1 flex items-center gap-1 text-slate-200 truncate font-medium">
            <Building2 className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
            <span className="truncate">
              {host.agency?.name || "Direct / Independent"}
            </span>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-[#130538] border border-[#362168]">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">
            Lifetime Rooms
          </span>
          <div className="mt-1 flex items-center gap-1 text-white font-bold">
            <Award className="w-3.5 h-3.5 text-[#6DF8FB] flex-shrink-0" />
            <span>{formatNumber(host.totalRoomsHosted || 1)} hosted</span>
          </div>
        </div>
      </div>
    </div>
  );
};
