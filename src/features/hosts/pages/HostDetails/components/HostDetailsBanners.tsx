import React from "react";
import { AlertTriangle, Clock, RotateCcw, XCircle, FileText, Flag } from "lucide-react";
import { HostEntity } from "@/features/shared/types";

interface HostDetailsBannersProps {
  host: HostEntity;
  onReviewDocuments: () => void;
  onViewReports?: () => void;
}

export const HostDetailsBanners: React.FC<HostDetailsBannersProps> = ({
  host,
  onReviewDocuments,
  onViewReports,
}) => {
  return (
    <div className="space-y-3">
      {/* Pending Verification Banner */}
      {host.verificationStatus === "pending" && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start sm:items-center gap-2.5 text-amber-300">
            <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <span className="font-bold text-white">Identity Verification Pending:</span> This
              creator has submitted identity documents awaiting manual administrative inspection.
            </div>
          </div>
          {host.documentImageUrl && (
            <button
              type="button"
              onClick={onReviewDocuments}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-[#130538] bg-amber-400 hover:bg-amber-300 transition-colors cursor-pointer shrink-0"
            >
              <FileText className="w-3.5 h-3.5" />
              Review Document
            </button>
          )}
        </div>
      )}

      {/* Reports Received Warning Banner */}
      {host.receivedReportsCount > 0 && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-300">
          <div className="flex items-start sm:items-center gap-2.5">
            <Flag className="w-5 h-5 text-rose-400 shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <span className="font-bold text-white">Moderation Warning:</span> This host has received{" "}
              <strong className="text-white underline">{host.receivedReportsCount} user reports</strong> for policy scrutiny.
            </div>
          </div>
          {onViewReports && (
            <button
              type="button"
              onClick={onViewReports}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/30 transition-colors cursor-pointer shrink-0"
            >
              Inspect Reports
            </button>
          )}
        </div>
      )}

      {/* Suspended Banner */}
      {host.accountStatus === "suspended" && (
        <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-start gap-3 text-xs text-orange-300">
          <AlertTriangle className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-white">
              Host Suspended {host.suspensionDurationDays ? `(${host.suspensionDurationDays} Days)` : ""}
            </div>
            <p className="text-orange-200/90">
              Reason: {host.suspensionReason || "Administrative policy sanction applied."}
            </p>
          </div>
        </div>
      )}

      {/* Banned Banner */}
      {host.accountStatus === "banned" && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-xs text-rose-300">
          <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-white">Permanent Platform Ban</div>
            <p className="text-rose-200/90">
              Reason: {host.banReason || "Severe platform violation. Live streaming and diamond payouts revoked."}
            </p>
          </div>
        </div>
      )}

      {/* Resubmission Required Banner */}
      {host.verificationStatus === "resubmission_required" && (
        <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-start gap-3 text-xs text-purple-300">
          <RotateCcw className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-white">Document Resubmission Requested</div>
            <p className="text-purple-200/90">
              Note: {host.rejectionReason || "Please upload a clearer official identity document."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
