import React from "react";
import { AlertTriangle, Ban, ShieldAlert, CheckCircle2, UserCheck } from "lucide-react";
import { UserEntity } from "../../../types/user.types";
import { formatDate } from "@/lib/date";

interface UserDetailsBannersProps {
  user: UserEntity;
  onReactivate: () => void;
  onVerifyEmail: () => void;
}

export const UserDetailsBanners: React.FC<UserDetailsBannersProps> = ({
  user,
  onReactivate,
  onVerifyEmail,
}) => {
  return (
    <div className="space-y-3">
      {/* Suspended Alert Banner */}
      {user.accountStatus === "suspended" && (
        <div className="rounded-2xl bg-orange-500/10 border border-orange-500/30 p-4.5 text-xs text-orange-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg animate-in fade-in duration-200">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-500/20 border border-orange-500/40 flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5 text-orange-400" />
            </div>
            <div className="space-y-1">
              <div className="font-bold text-sm text-white flex items-center gap-2">
                <span>Account Temporarily Suspended</span>
                <span className="px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 font-mono text-[11px] border border-orange-500/40">
                  {user.suspensionDurationDays
                    ? `${user.suspensionDurationDays} Days Duration`
                    : "Active Suspension"}
                </span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                <strong className="text-orange-300">Suspension Reason:</strong>{" "}
                {user.suspensionReason || "Administrative policy violation investigation."}
              </p>
              {user.suspendedAt && (
                <div className="text-[11px] text-orange-300/80">
                  Sanction applied on {formatDate(user.suspendedAt)}. Outgoing audio/video calls and gifting are temporarily restricted.
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onReactivate}
            className="px-4 py-2 text-xs font-bold bg-orange-500 hover:bg-orange-400 text-white rounded-full shadow-[0_0_12px_rgba(249,115,22,0.4)] transition-all cursor-pointer shrink-0 flex items-center gap-1.5"
          >
            <UserCheck className="w-3.5 h-3.5" />
            Lift Suspension
          </button>
        </div>
      )}

      {/* Banned Alert Banner */}
      {user.accountStatus === "banned" && (
        <div className="rounded-2xl bg-rose-500/10 border border-rose-500/30 p-4.5 text-xs text-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg animate-in fade-in duration-200">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center shrink-0 mt-0.5">
              <Ban className="w-5 h-5 text-rose-400" />
            </div>
            <div className="space-y-1">
              <div className="font-bold text-sm text-white flex items-center gap-2">
                <span>Account Permanently Banned</span>
                <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-mono text-[11px] border border-rose-500/40">
                  Full Platform Revocation
                </span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                <strong className="text-rose-300">Ban Reason:</strong>{" "}
                {user.banReason || "Severe terms of service breach or payment fraud."}
              </p>
              {user.bannedAt && (
                <div className="text-[11px] text-rose-300/80">
                  Sanction enforced on {formatDate(user.bannedAt)}. User cannot authenticate or utilize balances.
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onReactivate}
            className="px-4 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white rounded-full shadow-[0_0_12px_rgba(239,68,68,0.4)] transition-all cursor-pointer shrink-0 flex items-center gap-1.5"
          >
            <UserCheck className="w-3.5 h-3.5" />
            Pardon & Unban
          </button>
        </div>
      )}

      {/* Unverified Email Warning Banner */}
      {!user.isEmailVerified && (
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Unverified Email:</strong> The user has not completed their email address verification.
            </span>
          </div>
          <button
            type="button"
            onClick={onVerifyEmail}
            className="px-3 py-1 text-xs font-bold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-full transition-colors cursor-pointer shrink-0 flex items-center gap-1"
          >
            <CheckCircle2 className="w-3 h-3" />
            Mark Email As Verified
          </button>
        </div>
      )}

      {/* High Report Volume Alert */}
      {user.reportCount >= 3 && (
        <div className="rounded-2xl bg-purple-500/10 border border-purple-500/30 p-3 text-xs text-purple-200 flex items-center gap-2.5 shadow-md">
          <AlertTriangle className="w-4 h-4 text-purple-400 shrink-0" />
          <span>
            <strong>High Report Volume:</strong> This user has accumulated{" "}
            <span className="font-bold text-white">{user.reportCount} moderation reports</span> from platform hosts and participants.
          </span>
        </div>
      )}
    </div>
  );
};
