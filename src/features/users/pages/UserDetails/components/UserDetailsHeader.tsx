import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Copy,
  Check,
  Coins,
  ShieldAlert,
  Trash2,
  Mail,
  Phone,
  ShieldCheck,
  UserCheck,
  UserX,
  Ban,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";
import { UserEntity, UserAccountStatus } from "../../../types/user.types";
import { StatusBadge } from "@/components/common/StatusBadge";

interface UserDetailsHeaderProps {
  user: UserEntity;
  onAdjustDiamonds: () => void;
  onModerateUser: () => void;
  onChangeStatus: (targetStatus: UserAccountStatus) => void;
  onDelete: () => void;
  onToggleVerification: (verified: boolean) => void;
}

export const UserDetailsHeader: React.FC<UserDetailsHeaderProps> = ({
  user,
  onAdjustDiamonds,
  onModerateUser,
  onChangeStatus,
  onDelete,
  onToggleVerification,
}) => {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [revealContact, setRevealContact] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(user.userCode);
    setCopied(true);
    toast.success(`User code ${user.userCode} copied to clipboard!`);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleReveal = () => {
    if (!revealContact) {
      toast.info("Security Audit: User contact credentials revealed by administrator.", {
        duration: 3000,
      });
    }
    setRevealContact((prev) => !prev);
  };

  const maskEmail = (email: string) => {
    const parts = email.split("@");
    if (parts.length < 2) return email;
    const name = parts[0];
    const masked = name.slice(0, 2) + "****" + name.slice(-1);
    return `${masked}@${parts[1]}`;
  };

  const maskPhone = (phone: string) => {
    if (phone.length <= 6) return phone;
    return phone.slice(0, 4) + " •••• " + phone.slice(-3);
  };

  const getRiskTierBadge = (tier: UserEntity["riskTier"]) => {
    switch (tier) {
      case "VIP":
        return "bg-amber-500/15 text-amber-300 border-amber-500/30";
      case "HIGH_RISK":
        return "bg-rose-500/15 text-rose-300 border-rose-500/30";
      case "MONITORED":
        return "bg-purple-500/15 text-purple-300 border-purple-500/30";
      default:
        return "bg-slate-500/15 text-slate-300 border-slate-500/30";
    }
  };

  return (
    <div className="rounded-3xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-6">
      {/* Back button and breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate("/users")}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Users</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {/* Financial: Adjust Diamonds */}
          <button
            type="button"
            onClick={onAdjustDiamonds}
            className="px-3.5 py-1.5 text-xs font-bold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 rounded-full transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Coins className="w-3.5 h-3.5 text-emerald-400" />
            Adjust Diamonds
          </button>

          {/* Trust & Safety: Moderation */}
          <button
            type="button"
            onClick={onModerateUser}
            className="px-3.5 py-1.5 text-xs font-bold bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-500/30 rounded-full transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-purple-400" />
            Trust & Safety
          </button>

          {/* Status Transitions */}
          {user.accountStatus !== "active" && (
            <button
              type="button"
              onClick={() => onChangeStatus("active")}
              className="px-3.5 py-1.5 text-xs font-bold bg-[#6DF8FB]/15 hover:bg-[#6DF8FB]/25 text-[#6DF8FB] border border-[#6DF8FB]/30 rounded-full transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Activate
            </button>
          )}

          {user.accountStatus !== "suspended" && user.accountStatus !== "banned" && (
            <button
              type="button"
              onClick={() => onChangeStatus("suspended")}
              className="px-3.5 py-1.5 text-xs font-bold bg-orange-500/15 hover:bg-orange-500/25 text-orange-400 border border-orange-500/30 rounded-full transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <UserX className="w-3.5 h-3.5" />
              Suspend
            </button>
          )}

          {user.accountStatus !== "banned" && (
            <button
              type="button"
              onClick={() => onChangeStatus("banned")}
              className="px-3.5 py-1.5 text-xs font-bold bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 rounded-full transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Ban className="w-3.5 h-3.5" />
              Ban
            </button>
          )}

          {/* Permanent Delete */}
          <button
            type="button"
            onClick={onDelete}
            className="p-2 text-xs font-bold bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-full transition-colors cursor-pointer"
            title="Permanently Delete User (GDPR)"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Profile Info Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 pt-2 border-t border-[#362168]/60">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={user.avatarUrl}
              alt={user.fullName}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-[#362168] shadow-lg"
            />
            {user.accountStatus === "active" && (
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 ring-4 ring-[#1F1142]" />
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl font-bold text-white tracking-tight">{user.fullName}</h2>
              <StatusBadge status={user.accountStatus} />
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${getRiskTierBadge(
                  user.riskTier
                )}`}
              >
                {user.riskTier} TIER
              </span>
              {user.isEmailVerified ? (
                <button
                  type="button"
                  onClick={() => onToggleVerification(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 transition-colors cursor-pointer"
                  title="Click to revoke email verification"
                >
                  <ShieldCheck className="w-3 h-3" />
                  Email Verified
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onToggleVerification(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/25 transition-colors cursor-pointer"
                  title="Click to manually verify email"
                >
                  <ShieldAlert className="w-3 h-3" />
                  Email Unverified (Verify Now)
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400 flex-wrap">
              <span className="text-slate-300 font-medium">@{user.username}</span>
              <span className="text-slate-600">•</span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="font-mono text-xs text-[#6DF8FB] bg-[#130538] hover:bg-[#2A1A50] px-2 py-0.5 rounded-lg border border-[#362168] inline-flex items-center gap-1.5 transition-colors"
                title="Click to copy user code"
              >
                <span>{user.userCode}</span>
                {copied ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3 text-slate-400" />
                )}
              </button>
              <span className="text-slate-600">•</span>
              <span>
                {user.city ? `${user.city}, ` : ""}
                {user.country}
              </span>
            </div>
          </div>
        </div>

        {/* Masked Contact Strip with Reveal */}
        <div className="rounded-2xl bg-[#130538] border border-[#362168] p-3 text-xs space-y-1.5 min-w-[240px]">
          <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-[#362168] pb-1">
            <span className="font-semibold uppercase tracking-wider">Contact Credentials</span>
            <button
              type="button"
              onClick={handleToggleReveal}
              className="text-[#6DF8FB] hover:underline inline-flex items-center gap-1 font-semibold cursor-pointer"
            >
              {revealContact ? (
                <>
                  <EyeOff className="w-3 h-3" />
                  Mask
                </>
              ) : (
                <>
                  <Eye className="w-3 h-3" />
                  Reveal
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 text-slate-200">
            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-mono text-[11px]">
              {revealContact ? user.email : maskEmail(user.email)}
            </span>
          </div>

          <div className="flex items-center gap-2 text-slate-200">
            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-mono text-[11px]">
              {revealContact ? user.phone : maskPhone(user.phone)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
