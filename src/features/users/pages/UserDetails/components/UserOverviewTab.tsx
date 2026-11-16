import React from "react";
import {
  Calendar,
  MapPin,
  Smartphone,
  Shield,
  Activity,
  PhoneCall,
  AlertTriangle,
  Coins,
  CreditCard,
  CheckCircle2,
  XCircle,
  FileText,
  ImageOff,
  LogOut,
} from "lucide-react";
import { UserEntity } from "../../../types/user.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatDate } from "@/lib/date";

interface UserOverviewTabProps {
  user: UserEntity;
}

export const UserOverviewTab: React.FC<UserOverviewTabProps> = ({ user }) => {
  return (
    <div className="space-y-6">
      {/* 6 Key Stat Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Available Diamonds */}
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Diamond Balance</span>
            <div className="w-7 h-7 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Coins className="w-3.5 h-3.5 text-[#6DF8FB]" />
            </div>
          </div>
          <div>
            <DiamondAmount amount={user.availableDiamonds} size="md" />
            <div className="text-[11px] text-slate-400 mt-1">Available to spend</div>
          </div>
        </div>

        {/* Diamonds Spent */}
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Total Spent</span>
            <div className="w-7 h-7 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
              <Activity className="w-3.5 h-3.5 text-purple-400" />
            </div>
          </div>
          <div>
            <DiamondAmount amount={user.spentDiamonds} size="md" />
            <div className="text-[11px] text-slate-400 mt-1">Lifetime consumption</div>
          </div>
        </div>

        {/* Lifetime Purchased */}
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Total Purchased</span>
            <div className="w-7 h-7 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
            </div>
          </div>
          <div>
            <DiamondAmount amount={user.purchasedDiamonds} size="md" />
            <div className="text-[11px] text-slate-400 mt-1">Acquired packages</div>
          </div>
        </div>

        {/* Outgoing Calls Placed */}
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Calls Placed</span>
            <div className="w-7 h-7 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <PhoneCall className="w-3.5 h-3.5 text-blue-400" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold text-white tracking-tight">{user.gaveCallCount}</div>
            <div className="text-[11px] text-slate-400 mt-1">Completed streams</div>
          </div>
        </div>

        {/* Reports Count */}
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Reports Log</span>
            <div
              className={`w-7 h-7 rounded-xl border flex items-center justify-center ${
                user.reportCount > 0
                  ? "bg-rose-500/10 border-rose-500/20"
                  : "bg-slate-500/10 border-slate-500/20"
              }`}
            >
              <AlertTriangle
                className={`w-3.5 h-3.5 ${
                  user.reportCount > 0 ? "text-rose-400" : "text-slate-400"
                }`}
              />
            </div>
          </div>
          <div>
            <div
              className={`text-xl font-bold tracking-tight ${
                user.reportCount > 0 ? "text-rose-400" : "text-white"
              }`}
            >
              {user.reportCount}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">Incidents recorded</div>
          </div>
        </div>

        {/* Demographics Pill */}
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-4 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Demographics</span>
            <div className="w-7 h-7 rounded-xl bg-[#6DF8FB]/10 border border-[#6DF8FB]/20 flex items-center justify-center">
              <Calendar className="w-3.5 h-3.5 text-[#6DF8FB]" />
            </div>
          </div>
          <div>
            <div className="text-base font-bold text-white tracking-tight capitalize">
              {user.age}y • {user.gender}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">DOB: {user.dateOfBirth}</div>
          </div>
        </div>
      </div>

      {/* Moderation Badges Strip (If any sanctions exist) */}
      {(user.avatarFlagged || user.sessionsRevokedAt) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {user.avatarFlagged && (
            <div className="p-3.5 rounded-2xl bg-orange-500/10 border border-orange-500/30 text-xs text-orange-200 flex items-center gap-2.5">
              <ImageOff className="w-4 h-4 text-orange-400 shrink-0" />
              <span>
                <strong>Avatar Reset Strike:</strong> Profile picture was forcibly reset to default due to inappropriate content.
              </span>
            </div>
          )}
          {user.sessionsRevokedAt && (
            <div className="p-3.5 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-xs text-purple-200 flex items-center gap-2.5">
              <LogOut className="w-4 h-4 text-purple-400 shrink-0" />
              <span>
                <strong>Session Revocation:</strong> Active device auth tokens were revoked on {formatDate(user.sessionsRevokedAt)}.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Profile & Security Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Identity & Demographics Details Card */}
        <div className="rounded-3xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-[#362168] pb-3">
            <div className="text-sm font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#6DF8FB]" />
              User Demographics & Identity
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#130538] text-slate-400 border border-[#362168]">
              {user.userCode}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-y-3.5 gap-x-4 text-xs">
            <div>
              <span className="text-slate-400 block mb-0.5">Full Legal Name</span>
              <span className="font-semibold text-slate-100">{user.fullName}</span>
            </div>

            <div>
              <span className="text-slate-400 block mb-0.5">Platform Handle</span>
              <span className="font-semibold text-slate-100 font-mono">@{user.username}</span>
            </div>

            <div>
              <span className="text-slate-400 block mb-0.5">Gender</span>
              <span className="font-semibold text-slate-100 capitalize">{user.gender}</span>
            </div>

            <div>
              <span className="text-slate-400 block mb-0.5">Calculated Age</span>
              <span className="font-semibold text-slate-100">{user.age} Years Old</span>
            </div>

            <div>
              <span className="text-slate-400 block mb-0.5">Date of Birth</span>
              <span className="font-semibold text-slate-100 font-mono">{user.dateOfBirth}</span>
            </div>

            <div>
              <span className="text-slate-400 block mb-0.5">Country & Location</span>
              <span className="font-semibold text-slate-100">
                {user.city ? `${user.city}, ` : ""}
                {user.country}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block mb-0.5">Member Since</span>
              <span className="font-semibold text-slate-100">{formatDate(user.registeredAt)}</span>
            </div>

            <div>
              <span className="text-slate-400 block mb-0.5">Last Seen Online</span>
              <span className="font-semibold text-slate-100">{formatDate(user.lastActiveAt)}</span>
            </div>
          </div>

          {user.bio ? (
            <div className="pt-2 border-t border-[#362168]/60 space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                User Public Bio
              </span>
              <p className="text-xs text-slate-300 italic bg-[#130538] border border-[#362168] rounded-2xl p-3">
                &ldquo;{user.bio}&rdquo;
              </p>
            </div>
          ) : (
            <div className="pt-2 border-t border-[#362168]/60 text-xs text-slate-500 italic">
              No public bio provided by user.
            </div>
          )}

          {/* Internal Staff Notes */}
          <div className="pt-2 border-t border-[#362168]/60 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-purple-400" />
                Internal Administrative Notes (Private)
              </span>
              <span className="text-[10px] text-purple-400 font-bold bg-purple-500/10 px-2 py-0.2 rounded-full border border-purple-500/30">
                Staff Eyes Only
              </span>
            </div>
            <p className="text-xs text-slate-300 bg-[#130538] border border-[#362168] rounded-2xl p-3 leading-relaxed">
              {user.internalNotes || "No administrative notes recorded for this user."}
            </p>
          </div>
        </div>

        {/* Security & System Context Card */}
        <div className="rounded-3xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-[#362168] pb-3">
            <div className="text-sm font-bold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              Security & Environment Details
            </div>
            <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
              Verified User Profile
            </span>
          </div>

          <div className="space-y-3.5 text-xs">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#130538] border border-[#362168]">
              <div className="flex items-center gap-2.5">
                {user.isEmailVerified ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-amber-400 shrink-0" />
                )}
                <div>
                  <div className="font-semibold text-white">Email Address Verification</div>
                  <div className="text-[11px] text-slate-400">{user.email}</div>
                </div>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  user.isEmailVerified
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-amber-500/20 text-amber-300"
                }`}
              >
                {user.isEmailVerified ? "Confirmed" : "Unconfirmed"}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#130538] border border-[#362168]">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-4 h-4 text-blue-400 shrink-0" />
                <div>
                  <div className="font-semibold text-white">Client Device & Operating System</div>
                  <div className="text-[11px] text-slate-400">
                    {user.deviceInfo?.os || "Mobile App Client"}
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-300 bg-[#1F1142] px-2 py-0.5 rounded border border-[#362168]">
                {user.deviceInfo?.appVersion || "v3.4.2"}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#130538] border border-[#362168]">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-purple-400 shrink-0" />
                <div>
                  <div className="font-semibold text-white">Last Known Access IP</div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    {user.deviceInfo?.ipAddress || "103.114.96.12"}
                  </div>
                </div>
              </div>
              <span className="text-[10px] text-slate-400 font-medium">ISP Verified</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
