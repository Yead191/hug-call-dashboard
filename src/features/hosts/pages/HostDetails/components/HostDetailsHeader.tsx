import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Copy,
  Check,
  Edit2,
  FileText,
  ShieldAlert,
  ArrowRightLeft,
  Mail,
  Phone,
  Eye,
  EyeOff,
  Building2,
  User,
  Radio,
} from "lucide-react";
import { toast } from "sonner";
import { HostEntity, HostAccountStatus } from "@/features/shared/types";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatDate } from "@/lib/date";
import { getImageUrl } from "@/lib/getImageUrl";

interface HostDetailsHeaderProps {
  host: HostEntity;
  onEdit: () => void;
  onStatusChange: () => void;
  onReviewDocuments: () => void;
  onReassignAgency: () => void;
}

export const HostDetailsHeader: React.FC<HostDetailsHeaderProps> = ({
  host,
  onEdit,
  onStatusChange,
  onReviewDocuments,
  onReassignAgency,
}) => {
  const navigate = useNavigate();
  const [copiedCode, setCopiedCode] = useState(false);
  const [revealContact, setRevealContact] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(host.hostCode);
    setCopiedCode(true);
    toast.success(`Host code ${host.hostCode} copied!`);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const maskPhone = (phone: string) => {
    if (revealContact) return phone;
    return phone.replace(/(\+\d{3}\s?\d{2})\d{4}(\d{2})/, "$1 •••• $2");
  };

  const maskEmail = (email: string) => {
    if (revealContact) return email;
    const parts = email.split("@");
    if (parts.length < 2) return email;
    return `${parts[0].slice(0, 3)}••••@${parts[1]}`;
  };


  return (
    <div className="space-y-4">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <button
          type="button"
          onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate("/hosts"))}
          className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#6DF8FB] font-medium transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Hosts
        </button>
        <span>/</span>
        <span className="text-white font-medium">{host.fullName}</span>
      </div>

      {/* Main Profile Header Card */}
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        {/* Left: Avatar + Identity */}
        <div className="flex items-start sm:items-center gap-4">
          <div className="relative shrink-0">
            <img
              src={getImageUrl(host.profile)}
              alt={host.fullName}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-[#362168] shadow-lg"
            />
            {host.isLive && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center gap-1 border-2 border-[#1F1142] shadow-md animate-pulse">
                <Radio className="w-2.5 h-2.5" />
                LIVE
              </span>
            )}
            <span
              className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#1F1142] ${
                host.accountStatus === "active"
                  ? "bg-emerald-400"
                  : host.accountStatus === "suspended"
                    ? "bg-orange-500"
                    : host.accountStatus === "banned"
                      ? "bg-rose-500"
                      : "bg-amber-400"
              }`}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                {host.fullName}
              </h2>

              <span className="text-xs text-slate-400 font-mono">@{host.username}</span>

              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#130538] border border-[#362168] text-xs font-mono text-[#A78BFA] hover:text-white hover:border-[#6DF8FB] transition-all cursor-pointer"
                title="Copy Host Code"
              >
                <span>{host.hostCode}</span>
                {copiedCode ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3 text-slate-400" />
                )}
              </button>

              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-[#A78BFA]">
                Lvl {host.level}
              </span>

              {/* Type Badge: Individual or Under Agency */}
              {host.hostType === "UNDER_AGENCY" && host.agencyId ? (
                <button
                  type="button"
                  onClick={() => navigate(`/agencies/${host.agencyId}`)}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-pink-500/15 border border-pink-500/30 text-pink-300 hover:text-white hover:bg-pink-500/25 text-xs font-bold transition-all cursor-pointer"
                >
                  <Building2 className="w-3 h-3 text-pink-400" />
                  <span>Agency: {host.agencyName}</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold">
                  <User className="w-3 h-3 text-purple-400" />
                  Individual Host
                </span>
              )}

              <StatusBadge status={host.verificationStatus} />
              <StatusBadge status={host.accountStatus as HostAccountStatus} />
            </div>

            {/* Contact Details with Masking */}
            <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-300">{maskPhone(host.phone)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-300">{maskEmail(host.email)}</span>
              </div>
              <button
                type="button"
                onClick={() => setRevealContact(!revealContact)}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6DF8FB] hover:underline cursor-pointer"
              >
                {revealContact ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                {revealContact ? "Mask" : "Reveal (Logged)"}
              </button>
            </div>
            <div className="text-[11px] text-slate-500">
              Joined platform on {formatDate(host.joinedAt)} • Registered via {host.registeredVia}
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <button
            type="button"
            onClick={onEdit}
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] rounded-xl transition-all cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5 text-[#6DF8FB]" />
            Edit Profile
          </button>

          {host.documentImageUrl && (
            <button
              type="button"
              onClick={onReviewDocuments}
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-purple-300 hover:text-white bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 rounded-xl transition-all cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              Document
            </button>
          )}

          <button
            type="button"
            onClick={onReassignAgency}
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-amber-300 hover:text-white bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 rounded-xl transition-all cursor-pointer"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            Reassign
          </button>

          <button
            type="button"
            onClick={onStatusChange}
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-rose-300 hover:text-white bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 rounded-xl transition-all cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Status
          </button>
        </div>
      </div>
    </div>
  );
};
