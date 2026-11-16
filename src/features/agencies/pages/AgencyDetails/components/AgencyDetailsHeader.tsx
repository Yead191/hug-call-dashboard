import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Copy,
  Check,
  Edit2,
  FileText,
  ShieldAlert,
  Percent,
  Mail,
  Phone,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";
import { AgencyEntity } from "@/features/shared/types";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatDate } from "@/lib/date";

interface AgencyDetailsHeaderProps {
  agency: AgencyEntity;
  onEdit: () => void;
  onStatusChange: () => void;
  onReviewDocuments: () => void;
  onChangeCommission: () => void;
}

export const AgencyDetailsHeader: React.FC<AgencyDetailsHeaderProps> = ({
  agency,
  onEdit,
  onStatusChange,
  onReviewDocuments,
  onChangeCommission,
}) => {
  const navigate = useNavigate();
  const [copiedCode, setCopiedCode] = useState(false);
  const [revealContact, setRevealContact] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(agency.code);
    setCopiedCode(true);
    toast.success(`Agency code ${agency.code} copied!`);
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
          onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate("/agencies"))}
          className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#6DF8FB] font-medium transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Agencies
        </button>
        <span>/</span>
        <span className="text-white font-medium">{agency.name}</span>
      </div>

      {/* Main Agency Header Profile Card */}
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        {/* Left: Avatar + Identity */}
        <div className="flex items-start sm:items-center gap-4">
          <div className="relative shrink-0">
            <img
              src={agency.logoUrl}
              alt={agency.name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-[#362168] shadow-lg"
            />
            <span
              className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#1F1142] ${
                agency.accountStatus === "active"
                  ? "bg-emerald-400"
                  : agency.accountStatus === "suspended"
                  ? "bg-orange-500"
                  : agency.accountStatus === "banned"
                  ? "bg-rose-500"
                  : "bg-amber-400"
              }`}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                {agency.name}
              </h2>

              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#130538] border border-[#362168] text-xs font-mono text-[#A78BFA] hover:text-white hover:border-[#6DF8FB] transition-all cursor-pointer"
                title="Copy Agency Code"
              >
                <span>{agency.code}</span>
                {copiedCode ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3 text-slate-400" />
                )}
              </button>

              <StatusBadge status={agency.accountStatus} />
              <StatusBadge status={agency.verificationStatus} />

              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  agency.registeredVia === "admin"
                    ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                    : "bg-blue-500/15 text-blue-300 border-blue-500/30"
                }`}
              >
                {agency.registeredVia === "admin" ? "Admin Created" : "Self Registered"}
              </span>
            </div>

            {/* Owner & Contact with Masking */}
            <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-200">Owner: {agency.ownerName}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-300">{maskPhone(agency.phone)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-300">{maskEmail(agency.email)}</span>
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
              Joined platform on {formatDate(agency.createdAt)}
            </div>
          </div>
        </div>

        {/* Right: Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <button
            type="button"
            onClick={onEdit}
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] rounded-xl transition-all cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5 text-[#6DF8FB]" />
            Edit Profile
          </button>

          {agency.documentImageUrl && (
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
            onClick={onChangeCommission}
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-300 hover:text-white bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] rounded-xl transition-all cursor-pointer"
          >
            <Percent className="w-3.5 h-3.5 text-pink-400" />
            Commission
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
