import React, { useRef, useState } from "react";
import { Upload, Camera, Trash2, FileText, CheckCircle2 } from "lucide-react";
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
  imageUrl?: string;
  currentImageUrl?: string;
  onTypeChange?: (type: DocumentType) => void;
  onImageChange?: (imageUrl: string) => void;
  onImageSelected?: (imageUrl: string) => void;
  onRemove: () => void;
  isOptional?: boolean;
  isAdminCreation?: boolean;
  className?: string;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  documentType,
  imageUrl,
  currentImageUrl,
  onTypeChange,
  onImageChange,
  onImageSelected,
  onRemove,
  isOptional = false,
  isAdminCreation: _isAdminCreation = false,
  className = "",
}) => {
  const activeImage = imageUrl || currentImageUrl;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");

  const handleFile = (file: File) => {
    setError("");
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setError("Please select a valid image file (JPG, PNG, or WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Document image size must be under 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onImageChange?.(reader.result);
        onImageSelected?.(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className={`space-y-4 rounded-2xl bg-[#130538] border border-[#362168] p-5 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#6DF8FB]" />
              Identity Verification Document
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
            Upload either a National ID (NID) or Passport photo for manual admin verification.
          </p>
        </div>

        {/* Document Type Selector */}
        {onTypeChange && (
          <div className="w-[160px] shrink-0">
            <Select value={documentType} onValueChange={(val) => onTypeChange(val as DocumentType)}>
              <SelectTrigger>
                <SelectValue placeholder="Document Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NID">National ID (NID)</SelectItem>
                <SelectItem value="PASSPORT">Passport Photo</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) handleFile(e.target.files[0]);
        }}
      />

      {/* Upload Box / Image Preview */}
      {activeImage ? (
        <div className="relative rounded-2xl overflow-hidden border border-[#362168] bg-[#1F1142] p-4 flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:w-48 h-32 rounded-xl overflow-hidden border border-[#362168] shrink-0 bg-black/40">
            <img src={activeImage} alt="Verification Document" className="w-full h-full object-cover" />
            <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm text-[10px] font-bold text-[#6DF8FB] flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              {documentType} Attached
            </div>
          </div>

          <div className="space-y-2 flex-1 text-center sm:text-left">
            <div className="text-xs font-bold text-white">Document Image Uploaded</div>
            <p className="text-[11px] text-slate-400">
              The administrator will view this document in the verification queue to verify age and identity.
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] rounded-xl transition-all cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-[#6DF8FB]" />
                Change Image
              </button>
              <button
                type="button"
                onClick={onRemove}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`rounded-2xl border-2 border-dashed p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-2 ${
            dragActive
              ? "border-[#6DF8FB] bg-[#6DF8FB]/5"
              : "border-[#362168] hover:border-[#6DF8FB]/50 bg-[#1F1142]/50 hover:bg-[#1F1142]"
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-[#2A1A50] text-[#6DF8FB] flex items-center justify-center border border-[#362168]">
            <Upload className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-white">
              Click to browse or drag and drop {documentType === "NID" ? "NID" : "Passport"} photo
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Supports JPG, PNG, or WebP up to 5MB (single clear photo)
            </p>
          </div>
        </div>
      )}

      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  );
};

export default DocumentUpload;
