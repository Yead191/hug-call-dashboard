import React, { useState, useMemo } from "react";
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Maximize2,
  Minimize2,
  FileText,
  AlertTriangle,
} from "lucide-react";
import { DocumentType, VerificationStatus } from "@/features/shared/types";
import { StatusBadge } from "@/components/common/StatusBadge";

export interface DocumentViewerProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl?: string;
  documentImageUrl?: string;
  backImageUrl?: string;
  documentBackImageUrl?: string;
  documentType: DocumentType;
  applicantName: string;
  dateOfBirth?: string;
  verificationStatus: VerificationStatus;
  submittedAt?: string;
  onApprove?: () => void;
  onReject?: () => void;
  onRequestResubmission?: () => void;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  isOpen,
  onClose,
  imageUrl,
  documentImageUrl,
  backImageUrl,
  documentBackImageUrl,
  documentType,
  applicantName,
  dateOfBirth,
  verificationStatus,
  submittedAt,
  onApprove,
  onReject,
  onRequestResubmission,
}) => {
  const frontImg = imageUrl || documentImageUrl || "";
  const backImg = backImageUrl || documentBackImageUrl || "";
  const [selectedSide, setSelectedSide] = useState<"front" | "back">("front");
  const activeImage = selectedSide === "back" && backImg ? backImg : frontImg;

  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Calculate age from DOB if present
  const { age, isUnderage } = useMemo(() => {
    if (!dateOfBirth) return { age: null, isUnderage: false };
    const dob = new Date(dateOfBirth);
    // eslint-disable-next-line react-hooks/purity
    const diffMs = Date.now() - dob.getTime();
    const calculatedAge = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365.25));
    return { age: calculatedAge, isUnderage: calculatedAge < 18 };
  }, [dateOfBirth]);

  if (!isOpen) return null;

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.25, 0.5));
  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);
  const handleReset = () => {
    setZoom(1);
    setRotation(0);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md">
      {/* Container */}
      <div
        className={`relative w-full ${
          isFullscreen ? "h-full max-w-none" : "max-w-5xl h-[90vh]"
        } flex flex-col rounded-3xl bg-[#1F1142] border border-[#362168] shadow-2xl overflow-hidden transition-all`}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#362168] bg-[#130538]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-[#6DF8FB]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">{applicantName}</h3>
                <StatusBadge status={verificationStatus} />
                {isUnderage && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                    Underage ({age} yrs)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                {documentType === "NID" ? "National ID Document" : "International Passport Photo"}{" "}
                {submittedAt && `• Submitted ${submittedAt}`}
              </p>
            </div>
          </div>

          {/* Controls & Close */}
          <div className="flex flex-wrap items-center gap-2">
            {backImg && (
              <div className="flex items-center gap-1 bg-[#1F1142] border border-[#362168] rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSide("front");
                    handleReset();
                  }}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    selectedSide === "front"
                      ? "bg-[#6DF8FB] text-[#130538]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Front Side
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSide("back");
                    handleReset();
                  }}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    selectedSide === "back"
                      ? "bg-[#6DF8FB] text-[#130538]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Back Side
                </button>
              </div>
            )}

            <div className="flex items-center gap-1 bg-[#1F1142] border border-[#362168] rounded-xl p-1">
              <button
                type="button"
                onClick={handleZoomOut}
                className="p-1.5 text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-2 py-1 text-xs font-bold text-slate-300 hover:text-white"
                title="Reset zoom"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                className="p-1.5 text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <div className="w-px h-4 bg-[#362168] mx-0.5" />
              <button
                type="button"
                onClick={handleRotate}
                className="p-1.5 text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                title="Rotate 90 degrees"
              >
                <RotateCw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-1.5 text-slate-300 hover:text-white hover:bg-[#2A1A50] rounded-lg transition-colors cursor-pointer"
                title="Toggle Fullscreen"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-[#2A1A50] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Image Canvas / Viewport */}
        <div
          className="flex-1 overflow-auto p-4 flex items-center justify-center bg-black/60 relative select-none"
          onContextMenu={(e) => e.preventDefault()}
        >
          {activeImage ? (
            <div className="relative flex items-center justify-center">
              <div
                className="transition-transform duration-150 ease-out flex items-center justify-center"
                style={{
                  transform: `scale(${zoom}) rotate(${rotation}deg)`,
                }}
              >
                <img
                  src={activeImage}
                  alt="Verification Document"
                  className="max-h-[70vh] max-w-[85vw] object-contain rounded-xl shadow-2xl pointer-events-none"
                  draggable={false}
                />
              </div>
              {backImg && (
                <div className="absolute top-2 left-2 px-3 py-1 rounded-full bg-black/80 backdrop-blur-sm border border-[#362168] text-xs font-bold text-[#6DF8FB]">
                  Showing: {selectedSide === "front" ? "Front Side" : "Back Side"}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-500 space-y-2">
              <FileText className="w-12 h-12" />
              <p className="text-sm font-bold text-slate-400">No document image attached</p>
              <p className="text-xs text-slate-500">Applicant has not uploaded an identity document.</p>
            </div>
          )}
        </div>

        {/* Bottom Review Action Bar */}
        {(onApprove || onReject || onRequestResubmission) && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 border-t border-[#362168] bg-[#130538]">
            <div className="text-xs text-slate-400">
              Manual inspection mode: verify photo clarity, validity, and age requirement.
            </div>

            <div className="flex items-center gap-2.5">
              {onRequestResubmission && (
                <button
                  type="button"
                  onClick={onRequestResubmission}
                  className="px-4 py-2 text-xs font-bold text-purple-300 hover:text-white bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 rounded-full transition-colors cursor-pointer"
                >
                  Request Resubmission
                </button>
              )}
              {onReject && (
                <button
                  type="button"
                  onClick={onReject}
                  className="px-4 py-2 text-xs font-bold text-rose-300 hover:text-white bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 rounded-full transition-colors cursor-pointer"
                >
                  Reject Document
                </button>
              )}
              {onApprove && (
                <button
                  type="button"
                  onClick={onApprove}
                  className="px-5 py-2 text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full shadow-[0_0_12px_rgba(109,248,251,0.3)] transition-all cursor-pointer"
                >
                  Approve Verification
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentViewer;
