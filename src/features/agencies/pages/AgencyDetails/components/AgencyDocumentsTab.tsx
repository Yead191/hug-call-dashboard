import React, { useMemo } from "react";
import {
  FileText,
  Calendar,
  AlertCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Maximize2,
  ShieldCheck,
} from "lucide-react";
import { AgencyEntity } from "@/features/shared/types";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatDate } from "@/lib/date";

interface AgencyDocumentsTabProps {
  agency: AgencyEntity;
  onOpenViewer: () => void;
  onApprove: () => void;
  onReject: () => void;
  onRequestResubmission: () => void;
}

export const AgencyDocumentsTab: React.FC<AgencyDocumentsTabProps> = ({
  agency,
  onOpenViewer,
  onApprove,
  onReject,
  onRequestResubmission,
}) => {
  // Age Calculation & Under 18 Flag
  const age = useMemo(() => {
    if (!agency.dateOfBirth) return null;
    // eslint-disable-next-line react-hooks/purity
    const diff = Date.now() - new Date(agency.dateOfBirth).getTime();
    return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
  }, [agency.dateOfBirth]);
  const isUnderage = age !== null && age < 18;

  return (
    <div className="space-y-6">
      {/* Top Status & Action Bar */}
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-300">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white">Identity Verification Status</h3>
              <StatusBadge status={agency.verificationStatus} />
            </div>
            <p className="text-xs text-slate-400">
              Visual manual review by system administrator
            </p>
          </div>
        </div>

        {/* Action Buttons for Verification Review */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {agency.verificationStatus !== "approved" && (
            <button
              type="button"
              onClick={onApprove}
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-[#130538] bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all cursor-pointer shadow-md"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Approve Verification
            </button>
          )}

          {agency.verificationStatus !== "rejected" && (
            <button
              type="button"
              onClick={onReject}
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-rose-300 hover:text-white bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 rounded-xl transition-all cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              Reject
            </button>
          )}

          <button
            type="button"
            onClick={onRequestResubmission}
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-amber-300 hover:text-white bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 rounded-xl transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Request Resubmission
          </button>
        </div>
      </div>

      {/* Document Information & Preview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Document Metadata Card */}
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[#362168]">
            <FileText className="w-4 h-4 text-[#6DF8FB]" />
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Document Credentials
            </h4>
          </div>

          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#130538] border border-[#362168]">
              <span className="text-slate-400 font-medium">Document Type</span>
              <span className="font-bold text-white bg-purple-500/20 px-2.5 py-1 rounded-md border border-purple-500/30">
                {agency.documentType || "Not Specified"}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-[#130538] border border-[#362168]">
              <div className="flex items-center gap-1.5 text-slate-400">
                <Calendar className="w-3.5 h-3.5" />
                <span className="font-medium">Date of Birth</span>
              </div>
              <div className="text-right">
                <div className="font-bold text-white">
                  {agency.dateOfBirth ? formatDate(agency.dateOfBirth) : "Not Provided"}
                </div>
                {age !== null && (
                  <div className={`text-[11px] ${isUnderage ? "text-rose-400 font-bold" : "text-slate-400"}`}>
                    Age: {age} years {isUnderage ? "(UNDERAGE < 18)" : "(Eligible)"}
                  </div>
                )}
              </div>
            </div>

            {/* Underage Warning Alert */}
            {isUnderage && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <div>
                  <span className="font-bold text-white">Underage Alert: </span>
                  Owner date of birth indicates age is under 18 years. Platform policies require all agency representatives to be 18+.
                </div>
              </div>
            )}

            {/* Rejection / Resubmission reason if present */}
            {agency.rejectionReason && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs space-y-1">
                <div className="font-bold text-white">Review Note:</div>
                <p className="text-amber-200/90">{agency.rejectionReason}</p>
              </div>
            )}
          </div>
        </div>

        {/* Document Image Viewer Card (Front & Back) */}
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-[#362168]">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Identity Proof ({agency.documentType || "NID"})
            </h4>
            <span className="text-[11px] text-slate-400">Front & Back sides</span>
          </div>

          {agency.documentImageUrl || agency.documentBackImageUrl ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Front Side */}
              <div
                onClick={onOpenViewer}
                className="relative group rounded-xl overflow-hidden border border-[#362168] bg-[#130538] flex flex-col items-center justify-center min-h-[160px] cursor-pointer"
              >
                {agency.documentImageUrl ? (
                  <img
                    src={agency.documentImageUrl}
                    alt="Front side preview"
                    className="max-h-[150px] w-full object-contain p-2"
                    onContextMenu={(e) => e.preventDefault()}
                  />
                ) : (
                  <span className="text-slate-500 text-xs">No Front Side</span>
                )}
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm text-[10px] font-bold text-[#6DF8FB]">
                  Front Side
                </div>
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="px-3 py-1.5 rounded-lg bg-[#6DF8FB] text-[#130538] text-xs font-bold inline-flex items-center gap-1">
                    <Maximize2 className="w-3 h-3" /> Inspect
                  </span>
                </div>
              </div>

              {/* Back Side */}
              <div
                onClick={onOpenViewer}
                className="relative group rounded-xl overflow-hidden border border-[#362168] bg-[#130538] flex flex-col items-center justify-center min-h-[160px] cursor-pointer"
              >
                {agency.documentBackImageUrl ? (
                  <img
                    src={agency.documentBackImageUrl}
                    alt="Back side preview"
                    className="max-h-[150px] w-full object-contain p-2"
                    onContextMenu={(e) => e.preventDefault()}
                  />
                ) : (
                  <span className="text-slate-500 text-xs">No Back Side</span>
                )}
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm text-[10px] font-bold text-[#A78BFA]">
                  Back Side
                </div>
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="px-3 py-1.5 rounded-lg bg-[#6DF8FB] text-[#130538] text-xs font-bold inline-flex items-center gap-1">
                    <Maximize2 className="w-3 h-3" /> Inspect
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-500 space-y-2 border border-dashed border-[#362168] rounded-xl bg-[#130538]/40">
              <FileText className="w-8 h-8 mx-auto text-slate-600" />
              <p className="text-xs font-bold text-slate-400">No identity document on file</p>
              <p className="text-[11px] text-slate-500">
                Agency was provisioned without mandatory upload or document is pending submission.
              </p>
            </div>
          )}

          {(agency.documentImageUrl || agency.documentBackImageUrl) && (
            <button
              type="button"
              onClick={onOpenViewer}
              className="w-full py-2.5 rounded-xl border border-[#362168] bg-[#130538] hover:bg-[#2A1A50] text-xs font-bold text-[#6DF8FB] inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Open Inspection Lightbox (Zoom & Rotate)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
