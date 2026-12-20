import React from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Building2,
  CheckCircle2,
  Radio,
  Award,
  Video,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { LiveStreamHost } from "../../../types/liveStream.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatNumber } from "@/lib/formatters";
import { getImageUrl } from "@/lib/getImageUrl";

interface LiveStreamHostCardProps {
  host: LiveStreamHost;
  isLiveNow?: boolean;
}

export const LiveStreamHostCard: React.FC<LiveStreamHostCardProps> = ({
  host,
  isLiveNow = false,
}) => {
  const navigate = useNavigate();

  return (
    <div className="rounded-3xl bg-[#1F1142] border border-[#362168] p-5 sm:p-6 shadow-xl space-y-5">
      <div className="flex items-center justify-between border-b border-[#362168] pb-4">
        <h3 className="text-xs font-bold text-[#6DF8FB] uppercase tracking-wider flex items-center gap-2">
          <User className="w-4 h-4" />
          <span>Host Creator Profile</span>
        </h3>
        {host.verificationStatus === "approved" || host.verificationStatus === "VERIFIED" ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
            <CheckCircle2 className="w-3 h-3" />
            Verified Talent
          </span>
        ) : (
          <span className="inline-flex items-center text-[10px] font-bold text-slate-400 bg-slate-500/10 px-2.5 py-0.5 rounded-full">
            Unverified
          </span>
        )}
      </div>

      {/* Host Avatar + Name */}
      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#6DF8FB]/40 shadow-[0_0_15px_rgba(109,248,251,0.2)]">
            <img
              src={getImageUrl(host.avatar)}
              alt={host.name}
              className="w-full h-full object-cover"
            />
          </div>
          {isLiveNow && (
            <span className="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[9px] font-black border border-[#1F1142] flex items-center gap-0.5">
              <Radio className="w-2 h-2 animate-pulse" />
              LIVE
            </span>
          )}
        </div>

        <div className="space-y-1 min-w-0 flex-1">
          <div className="font-bold text-base text-white truncate flex items-center gap-1.5">
            <span>{host.name}</span>
          </div>
          <div className="text-xs text-slate-400 font-mono">@{host.username}</div>

          {/* Affiliation Link */}
          <div className="pt-0.5">
            {host.registrationType === "AGENCY" && host.agency ? (
              <button
                type="button"
                onClick={() => navigate(`/agencies/${host.agency?.id}`)}
                className="inline-flex items-center gap-1.5 text-xs text-pink-400 hover:text-pink-300 font-bold hover:underline cursor-pointer"
              >
                <Building2 className="w-3 h-3" />
                <span className="truncate">{host.agency.name}</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-purple-400 font-bold">
                <User className="w-3 h-3" />
                <span>Independent Host</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Host Lifetime Performance Stats Grid */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <div className="p-3 rounded-2xl bg-[#130538] border border-[#362168] space-y-0.5">
          <div className="text-[10px] text-slate-400 flex items-center gap-1 font-medium">
            <Award className="w-3 h-3 text-[#6DF8FB]" />
            <span>Lifetime Earning</span>
          </div>
          <div className="pt-0.5">
            <DiamondAmount amount={host.totalEarnings || 0} size="sm" />
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-[#130538] border border-[#362168] space-y-0.5">
          <div className="text-[10px] text-slate-400 flex items-center gap-1 font-medium">
            <Video className="w-3 h-3 text-purple-400" />
            <span>Total Broadcasts</span>
          </div>
          <div className="text-sm font-bold text-white font-mono">
            {formatNumber(host.totalLiveSessions || 1)} sessions
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-[#130538] border border-[#362168] space-y-0.5">
          <div className="text-[10px] text-slate-400 flex items-center gap-1 font-medium">
            <AlertTriangle className="w-3 h-3 text-rose-400" />
            <span>Lifetime Reports</span>
          </div>
          <div className="text-sm font-bold text-white font-mono">
            {host.totalReports || 0} flags
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-[#130538] border border-[#362168] space-y-0.5">
          <div className="text-[10px] text-slate-400 flex items-center gap-1 font-medium">
            <span>Account Status</span>
          </div>
          <div className="text-xs font-bold text-emerald-400 uppercase pt-0.5">
            {host.accountStatus || "ACTIVE"}
          </div>
        </div>
      </div>

      {/* Action to Host Details */}
      <button
        type="button"
        onClick={() => navigate(`/hosts/${host.id}`)}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] text-xs font-bold text-white transition-all cursor-pointer group/btn"
      >
        <span>Open Full Creator Record</span>
        <ArrowRight className="w-3.5 h-3.5 text-[#6DF8FB] group-hover/btn:translate-x-1 transition-transform" />
      </button>
    </div>
  );
};
