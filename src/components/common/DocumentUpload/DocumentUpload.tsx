import React, { useRef, useState } from "react";
import { Upload, Camera, Trash2, FileText, CheckCircle2, Copy } from "lucide-react";
import { DocumentType } from "@/features/shared/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface DocumentUploadProps {
  documentType: DocumentType;
  onTypeChange?: (type: DocumentType) => void;
  // Front image
  frontImageUrl?: string;
  onFrontImageChange?: (imageUrl: string) => void;
  onFrontRemove?: () => void;
  // Back image
  backImageUrl?: string;
  onBackImageChange?: (imageUrl: string) => void;
  onBackRemove?: () => void;
  // Backward-compatibility props
  imageUrl?: string;
  currentImageUrl?: string;
  onImageChange?: (imageUrl: string) => void;
  onImageSelected?: (imageUrl: string) => void;
  onRemove?: () => void;
  isOptional?: boolean;
  isAdminCreation?: boolean;
  className?: string;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  documentType,
  onTypeChange,
  frontImageUrl,
  onFrontImageChange,
  onFrontRemove,
  backImageUrl,
  onBackImageChange,
  onBackRemove,
  imageUrl,
  currentImageUrl,
  onImageChange,
  onImageSelected,
  onRemove,
  isOptional = false,
  isAdminCreation: _isAdminCreation = false,
  className = "",
}) => {
  const frontImage = frontImageUrl || imageUrl || currentImageUrl || "";
  const backImage = backImageUrl || "";

  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);
  const multiInputRef = useRef<HTMLInputElement>(null);

  const [dragFrontActive, setDragFrontActive] = useState(false);
  const [dragBackActive, setDragBackActive] = useState(false);
  const [error, setError] = useState("");

  const validateFile = (file: File): boolean => {
    setError("");
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setError("Please select a valid image file (JPG, PNG, or WebP).");
      return false;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Document image size must be under 5MB per file.");
      return false;
    }
    return true;
  };

  const handleFrontFile = (file: File) => {
    if (!validateFile(file)) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onFrontImageChange?.(reader.result);
        onImageChange?.(reader.result);
        onImageSelected?.(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleBackFile = (file: File) => {
    if (!validateFile(file)) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onBackImageChange?.(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleMultipleFiles = (files: FileList) => {
    if (files.length === 0) return;
    if (files.length === 1) {
      handleFrontFile(files[0]);
    } else {
      handleFrontFile(files[0]);
      handleBackFile(files[1]);
    }
  };

  const handleRemoveFront = () => {
    onFrontRemove?.();
    onRemove?.();
    if (onFrontImageChange) onFrontImageChange("");
    if (onImageChange) onImageChange("");
  };

  const handleRemoveBack = () => {
    onBackRemove?.();
    if (onBackImageChange) onBackImageChange("");
  };

  return (
    <div className={`space-y-4 rounded-2xl bg-[#130538] border border-[#362168] p-5 ${className}`}>
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#6DF8FB]" />
              Identity Verification Document (Front & Back)
            </h4>
            {isOptional ? (
              <span className="text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-full bg-[#1F1142] border border-[#362168]">
                Optional (Admin Created)
              </span>
            ) : (
              <span className="text-[10px] font-bold text-amber-400 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20">
                Required for Verification
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Upload both Front and Back photos for {documentType === "NID" ? "National ID (NID)" : "Passport"}.
          </p>
        </div>

        {/* Document Type Selector */}
        {onTypeChange && (
          <div className="w-[170px] shrink-0">
            <Select value={documentType} onValueChange={(val) => onTypeChange(val as DocumentType)}>
              <SelectTrigger className="bg-[#1F1142] border-[#362168] text-slate-200">
                <SelectValue placeholder="Document Type" />
              </SelectTrigger>
              <SelectContent className="bg-[#1F1142] border-[#362168] text-slate-200">
                <SelectItem value="NID">National ID (NID)</SelectItem>
                <SelectItem value="PASSPORT">Passport Photo</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Hidden File Inputs */}
      <input
        ref={frontInputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) handleFrontFile(e.target.files[0]);
        }}
      />
      <input
        ref={backInputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) handleBackFile(e.target.files[0]);
        }}
      />
      <input
        ref={multiInputRef}
        type="file"
        multiple
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
        onChange={(e) => {
          if (e.target.files) handleMultipleFiles(e.target.files);
        }}
      />

      {/* Quick Multi-Upload Button Strip (Optional helper) */}
      {(!frontImage || !backImage) && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-[#1F1142]/60 border border-[#362168] text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <Copy className="w-3.5 h-3.5 text-[#6DF8FB]" />
            <span>Have both sides ready? Select both files at once:</span>
          </div>
          <button
            type="button"
            onClick={() => multiInputRef.current?.click()}
            className="px-3 py-1 rounded-lg bg-[#2A1A50] hover:bg-[#362168] text-[#6DF8FB] font-bold text-[11px] border border-[#362168] transition-colors cursor-pointer"
          >
            Upload Both Sides Together
          </button>
        </div>
      )}

      {/* Front & Back Dual Upload Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Slot 1: Front Side */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-300 flex items-center gap-1.5">
              <span>1. Front Side</span>
              {documentType === "PASSPORT" ? "(Photo Page)" : "(NID Front)"}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.2 rounded-full border ${
                frontImage
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                  : "bg-amber-500/15 text-amber-300 border-amber-500/30"
              }`}
            >
              {frontImage ? "Front Attached" : "Required"}
            </span>
          </div>

          {frontImage ? (
            <div className="relative rounded-xl overflow-hidden border border-[#362168] bg-[#1F1142] p-3 flex items-center gap-3">
              <div className="relative w-28 h-20 rounded-lg overflow-hidden border border-[#362168] shrink-0 bg-black/40">
                <img
                  src={frontImage}
                  alt="Front Document"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-1 left-1 px-1.5 py-0.2 rounded bg-black/70 backdrop-blur-sm text-[9px] font-bold text-emerald-400 flex items-center gap-0.5">
                  <CheckCircle2 className="w-2.5 h-2.5" />
                  Front
                </div>
              </div>

              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="text-xs font-bold text-white truncate">
                  Front Side Uploaded
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => frontInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-white bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] rounded-lg transition-colors cursor-pointer"
                  >
                    <Camera className="w-3 h-3 text-[#6DF8FB]" />
                    Change
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveFront}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div
              onDragEnter={(e) => {
                e.preventDefault();
                setDragFrontActive(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setDragFrontActive(false);
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                setDragFrontActive(false);
                if (e.dataTransfer.files?.[0]) handleFrontFile(e.dataTransfer.files[0]);
              }}
              onClick={() => frontInputRef.current?.click()}
              className={`rounded-xl border-2 border-dashed p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-1.5 min-h-[140px] ${
                dragFrontActive
                  ? "border-[#6DF8FB] bg-[#6DF8FB]/5"
                  : "border-[#362168] hover:border-[#6DF8FB]/50 bg-[#1F1142]/40 hover:bg-[#1F1142]"
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-[#2A1A50] text-[#6DF8FB] flex items-center justify-center border border-[#362168]">
                <Upload className="w-4 h-4" />
              </div>
              <p className="text-xs font-bold text-white">
                Upload Front Side Photo
              </p>
              <p className="text-[10px] text-slate-400">
                JPG, PNG, or WebP up to 5MB
              </p>
            </div>
          )}
        </div>

        {/* Slot 2: Back Side */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-300 flex items-center gap-1.5">
              <span>2. Back Side</span>
              {documentType === "PASSPORT" ? "(Optional)" : "(NID Back)"}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.2 rounded-full border ${
                backImage
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                  : documentType === "PASSPORT"
                  ? "bg-slate-500/15 text-slate-300 border-slate-500/30"
                  : "bg-amber-500/15 text-amber-300 border-amber-500/30"
              }`}
            >
              {backImage
                ? "Back Attached"
                : documentType === "PASSPORT"
                ? "Optional"
                : "Required"}
            </span>
          </div>

          {backImage ? (
            <div className="relative rounded-xl overflow-hidden border border-[#362168] bg-[#1F1142] p-3 flex items-center gap-3">
              <div className="relative w-28 h-20 rounded-lg overflow-hidden border border-[#362168] shrink-0 bg-black/40">
                <img
                  src={backImage}
                  alt="Back Document"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-1 left-1 px-1.5 py-0.2 rounded bg-black/70 backdrop-blur-sm text-[9px] font-bold text-emerald-400 flex items-center gap-0.5">
                  <CheckCircle2 className="w-2.5 h-2.5" />
                  Back
                </div>
              </div>

              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="text-xs font-bold text-white truncate">
                  Back Side Uploaded
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => backInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-white bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] rounded-lg transition-colors cursor-pointer"
                  >
                    <Camera className="w-3 h-3 text-[#6DF8FB]" />
                    Change
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveBack}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div
              onDragEnter={(e) => {
                e.preventDefault();
                setDragBackActive(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setDragBackActive(false);
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                setDragBackActive(false);
                if (e.dataTransfer.files?.[0]) handleBackFile(e.dataTransfer.files[0]);
              }}
              onClick={() => backInputRef.current?.click()}
              className={`rounded-xl border-2 border-dashed p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-1.5 min-h-[140px] ${
                dragBackActive
                  ? "border-[#6DF8FB] bg-[#6DF8FB]/5"
                  : "border-[#362168] hover:border-[#6DF8FB]/50 bg-[#1F1142]/40 hover:bg-[#1F1142]"
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-[#2A1A50] text-[#6DF8FB] flex items-center justify-center border border-[#362168]">
                <Upload className="w-4 h-4" />
              </div>
              <p className="text-xs font-bold text-white">
                Upload Back Side Photo
              </p>
              <p className="text-[10px] text-slate-400">
                JPG, PNG, or WebP up to 5MB
              </p>
            </div>
          )}
        </div>
      </div>

      {error && <p className="text-xs text-rose-400 font-medium">{error}</p>}
    </div>
  );
};

export default DocumentUpload;
