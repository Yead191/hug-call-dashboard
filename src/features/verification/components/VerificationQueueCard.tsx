import React from "react";
import {
  Maximize2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Calendar,
  AlertCircle,
  Building2,
  User,
  Clock,
} from "lucide-react";
import { VerificationQueueItem } from "../types/verification.types";
import { formatDate } from "@/lib/date";

interface VerificationQueueCardProps {
  item: VerificationQueueItem;
  onInspect: (item: VerificationQueueItem) => void;
  onApprove: (item: VerificationQueueItem) => void;
  onReject: (item: VerificationQueueItem) => void;
  onRequestResubmission: (item: VerificationQueueItem) => void;
}

export const VerificationQueueCard: React.FC<VerificationQueueCardProps> = ({
  item,
  onInspect,
  onApprove,
  onReject,
  onRequestResubmission,
}) => {
  return (
    <div
      className={`rounded-2xl bg-[#1F1142] border shadow-xl p-5 flex flex-col justify-between space-y-4 transition-all ${
        item.isUnderage
          ? "border-rose-500/50 hover:border-rose-400"
          : "border-[#362168] hover:border-[#6DF8FB]/40"
      }`}
    >
      <div className="space-y-3.5">
        {/* Top Badges */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase inline-flex items-center gap-1 ${
                item.entityType === "AGENCY"
                  ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                  : "bg-pink-500/15 text-pink-300 border-pink-500/30"
              }`}
            >
              {item.entityType === "AGENCY" ? (
                <Building2 className="w-3 h-3" />
              ) : (
                <User className="w-3 h-3" />
              )}
              <span>{item.entityType}</span>
            </span>

            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 uppercase">
              Pending Review
            </span>
          </div>

          <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatDate(item.submittedAt)}
          </span>
        </div>

        {/* Applicant Profile */}
        <div className="flex items-start gap-3">
          <img
            src={item.avatarUrl}
            alt={item.name}
            className="w-12 h-12 rounded-xl object-cover border border-[#362168] shrink-0"
          />
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-white truncate">{item.name}</h4>
            <div className="text-xs font-mono text-[#6DF8FB]">{item.code}</div>
            <div className="text-[11px] text-slate-400 truncate">{item.email}</div>
          </div>
        </div>

        {/* Single Document Preview Thumbnail */}
        <div
          onClick={() => onInspect(item)}
          className="relative group rounded-xl overflow-hidden border border-[#362168] bg-[#130538] h-32 flex items-center justify-center cursor-pointer"
        >
          {item.documentImageUrl ? (
            <img
              src={item.documentImageUrl}
              alt="Verification document"
              className="max-h-full w-full object-contain p-2 group-hover:scale-105 transition-transform"
              onContextMenu={(e) => e.preventDefault()}
            />
          ) : (
            <div className="text-slate-500 text-xs">No image uploaded</div>
          )}

          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <span className="px-3 py-1.5 rounded-lg bg-[#6DF8FB] text-[#130538] text-xs font-bold inline-flex items-center gap-1.5 shadow-lg">
              <Maximize2 className="w-3.5 h-3.5" />
              Inspect
            </span>
          </div>
        </div>

        {/* Document Details & Underage Alert */}
        <div className="p-3 rounded-xl bg-[#130538] border border-[#362168] space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Document Type:</span>
            <span className="font-bold text-white bg-purple-500/20 px-2 py-0.5 rounded text-[10px] border border-purple-500/30">
              {item.documentType || "NID"}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1">
              <Calendar className="w-3 h-3" /> Date of Birth:
            </span>
            <span className="font-medium text-slate-200">
              {item.dateOfBirth ? formatDate(item.dateOfBirth) : "Not Provided"}
            </span>
          </div>

          {item.isUnderage && (
            <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px] font-bold flex items-center gap-1.5 mt-1">
              <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span>UNDERAGE: Applicant is {item.age} years old (Policy: 18+)</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-3 border-t border-[#362168] flex items-center gap-2">
        <button
          type="button"
          onClick={() => onApprove(item)}
          className="flex-1 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition-all cursor-pointer inline-flex items-center justify-center gap-1"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Approve</span>
        </button>

        <button
          type="button"
          onClick={() => onRequestResubmission(item)}
          className="py-2 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all cursor-pointer"
          title="Request Resubmission"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onReject(item)}
          className="py-2 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-bold transition-all cursor-pointer"
          title="Reject Document"
        >
          <XCircle className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
