import React, { useState, useMemo } from "react";
import {
  X,
  User,
  ShieldCheck,
  AlertCircle,
  Building2,
  FileCheck,
} from "lucide-react";
import { HostEntity, HostType, DocumentType } from "@/features/shared/types";
import { DocumentUpload } from "@/components/common/DocumentUpload";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAgencies } from "@/features/shared/mock/mockData";

interface HostCreateEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  hostToEdit?: HostEntity;
  defaultAgencyId?: string;
  onSubmit: (data: Partial<HostEntity>) => void;
}

export const HostCreateEditModal: React.FC<HostCreateEditModalProps> = ({
  isOpen,
  onClose,
  hostToEdit,
  defaultAgencyId,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <HostCreateEditModalContent
      key={hostToEdit?.id ?? defaultAgencyId ?? "create"}
      onClose={onClose}
      hostToEdit={hostToEdit}
      defaultAgencyId={defaultAgencyId}
      onSubmit={onSubmit}
    />
  );
};

const HostCreateEditModalContent: React.FC<Omit<HostCreateEditModalProps, "isOpen">> = ({
  onClose,
  hostToEdit,
  defaultAgencyId,
  onSubmit,
}) => {
  const isEditing = Boolean(hostToEdit);
  const agencies = getAgencies();

  const [fullName, setFullName] = useState(hostToEdit?.fullName || "");
  const [username, setUsername] = useState(hostToEdit?.username || "");
  const [phone, setPhone] = useState(hostToEdit?.phone || "");
  const [email, setEmail] = useState(hostToEdit?.email || "");
  const [country, setCountry] = useState(hostToEdit?.country || "Bangladesh");
  const [avatarUrl, setAvatarUrl] = useState(hostToEdit?.avatarUrl || "");
  const [hostType, setHostType] = useState<HostType>(
    hostToEdit?.hostType || (defaultAgencyId ? "UNDER_AGENCY" : "INDIVIDUAL")
  );
  const [agencyId, setAgencyId] = useState<string>(
    hostToEdit?.agencyId || defaultAgencyId || (agencies[0]?.id ?? "")
  );

  // Identity Verification
  const [documentType, setDocumentType] = useState<DocumentType>(
    hostToEdit?.documentType || "NID"
  );
  const [documentImageUrl, setDocumentImageUrl] = useState<string>(
    hostToEdit?.documentImageUrl || ""
  );
  const [documentBackImageUrl, setDocumentBackImageUrl] = useState<string>(
    hostToEdit?.documentBackImageUrl || ""
  );
  const [dateOfBirth, setDateOfBirth] = useState<string>(
    hostToEdit?.dateOfBirth || "2000-01-01"
  );
  const [verifyNowDirectly, setVerifyNowDirectly] = useState(false);

  // Validation
  const [errors, setErrors] = useState<Record<string, string>>({});

  const age = useMemo(() => {
    if (!dateOfBirth) return null;
    // eslint-disable-next-line react-hooks/purity
    const diff = Date.now() - new Date(dateOfBirth).getTime();
    return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
  }, [dateOfBirth]);
  const isUnderage = age !== null && age < 18;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) newErrors.fullName = "Full name is required";
    if (!username.trim()) newErrors.username = "Username handle is required";
    if (hostType === "UNDER_AGENCY" && !agencyId) {
      newErrors.agencyId = "Please select an agency affiliation";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload: Partial<HostEntity> = {
      fullName: fullName.trim(),
      username: username.trim().toLowerCase().replace(/^@/, ""),
      phone: phone.trim(),
      email: email.trim(),
      country: country.trim(),
      avatarUrl:
        avatarUrl.trim() ||
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      hostType,
      agencyId: hostType === "UNDER_AGENCY" ? agencyId : undefined,
      documentType,
      documentImageUrl: documentImageUrl || undefined,
      documentBackImageUrl: documentBackImageUrl || undefined,
      dateOfBirth,
      ...(verifyNowDirectly
        ? { verificationStatus: "approved" as const, accountStatus: "active" as const }
        : {}),
    };

    onSubmit(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl my-8 bg-[#1F1142] border border-[#362168] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#362168] bg-[#130538]/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#6DF8FB]/15 border border-[#6DF8FB]/30 flex items-center justify-center text-[#6DF8FB]">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {isEditing ? `Edit Creator: ${hostToEdit?.fullName}` : "Register New Host Creator"}
              </h3>
              <p className="text-xs text-slate-400">
                {isEditing
                  ? "Update creator profile, type affiliation, and status."
                  : "Provision a new live streaming creator account."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] text-slate-400 hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
          {/* Section 1: Creator Affiliation Type */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-white uppercase tracking-wider block">
              1. Host Affiliation
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setHostType("INDIVIDUAL")}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  hostType === "INDIVIDUAL"
                    ? "bg-[#6DF8FB]/10 border-[#6DF8FB] text-white"
                    : "bg-[#130538] border-[#362168] text-slate-400 hover:text-white"
                }`}
              >
                <User className="w-5 h-5 text-purple-400 shrink-0" />
                <div>
                  <div className="font-bold text-xs text-white">Individual Host</div>
                  <div className="text-[10px] text-slate-400">Self-operating talent</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setHostType("UNDER_AGENCY")}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                  hostType === "UNDER_AGENCY"
                    ? "bg-[#6DF8FB]/10 border-[#6DF8FB] text-white"
                    : "bg-[#130538] border-[#362168] text-slate-400 hover:text-white"
                }`}
              >
                <Building2 className="w-5 h-5 text-pink-400 shrink-0" />
                <div>
                  <div className="font-bold text-xs text-white">Under Agency</div>
                  <div className="text-[10px] text-slate-400">Recruited by agency</div>
                </div>
              </button>
            </div>

            {hostType === "UNDER_AGENCY" && (
              <div className="space-y-1.5 pt-2">
                <label className="text-slate-300 font-medium">Assign To Agency *</label>
                <Select value={agencyId} onValueChange={setAgencyId}>
                  <SelectTrigger className="w-full bg-[#130538] border-[#362168] text-slate-200">
                    <SelectValue placeholder="Select target agency" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1F1142] border-[#362168] text-slate-200 max-h-56">
                    {agencies.map((agn) => (
                      <SelectItem key={agn.id} value={agn.id}>
                        {agn.name} ({agn.code}) - {agn.commissionRate}% comm.
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.agencyId && (
                  <p className="text-rose-400 text-[11px]">{errors.agencyId}</p>
                )}
              </div>
            )}
          </div>

          {/* Section 2: Personal & Contact Information */}
          <div className="space-y-3 pt-3 border-t border-[#362168]">
            <label className="text-xs font-bold text-white uppercase tracking-wider block">
              2. Basic Information
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">Full Legal Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Aria Thorne"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#130538] border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
                />
                {errors.fullName && (
                  <p className="text-rose-400 text-[11px]">{errors.fullName}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">Username Handle (@) *</label>
                <input
                  type="text"
                  placeholder="e.g. ariathorne"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#130538] border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
                />
                {errors.username && (
                  <p className="text-rose-400 text-[11px]">{errors.username}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">Phone Number</label>
                <input
                  type="tel"
                  placeholder="+880 1700 000000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#130538] border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">Email Address</label>
                <input
                  type="email"
                  placeholder="host@hugcall.live"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#130538] border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#130538] border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">Avatar Image URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#130538] border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Identity Verification (Single Document) */}
          <div className="space-y-4 pt-3 border-t border-[#362168]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white uppercase tracking-wider block">
                3. Identity Verification (Single Document)
              </label>
              <span className="text-[11px] text-slate-400">
                Optional for admin creation
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-slate-300 font-medium">Document Type</label>
                <Select
                  value={documentType}
                  onValueChange={(v) => setDocumentType(v as DocumentType)}
                >
                  <SelectTrigger className="w-full bg-[#130538] border-[#362168] text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1F1142] border-[#362168] text-slate-200">
                    <SelectItem value="NID">National ID Card (NID)</SelectItem>
                    <SelectItem value="PASSPORT">International Passport</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-slate-300 font-medium">Date of Birth</label>
                  {age !== null && (
                    <span
                      className={`text-[11px] font-bold ${
                        isUnderage ? "text-rose-400" : "text-emerald-400"
                      }`}
                    >
                      {age} yrs {isUnderage ? "(Underage < 18)" : "(18+ OK)"}
                    </span>
                  )}
                </div>
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#130538] border border-[#362168] text-white focus:outline-none focus:border-[#6DF8FB]"
                />
              </div>
            </div>

            {isUnderage && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>
                  Warning: Host date of birth indicates age is under 18 years. Platform streaming rules strictly mandate 18+.
                </span>
              </div>
            )}

            <DocumentUpload
              documentType={documentType}
              frontImageUrl={documentImageUrl}
              onFrontImageChange={setDocumentImageUrl}
              backImageUrl={documentBackImageUrl}
              onBackImageChange={setDocumentBackImageUrl}
              onTypeChange={setDocumentType}
              onRemove={() => {
                setDocumentImageUrl("");
                setDocumentBackImageUrl("");
              }}
              isAdminCreation={true}
            />

            {/* Direct Verification Option */}
            <div className="p-4 rounded-xl bg-[#130538] border border-[#362168] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FileCheck className="w-5 h-5 text-[#6DF8FB]" />
                <div>
                  <div className="font-bold text-white text-xs">Direct Manual Approval</div>
                  <div className="text-[11px] text-slate-400">
                    Directly mark host verification as Approved upon submission
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={verifyNowDirectly}
                onChange={(e) => setVerifyNowDirectly(e.target.checked)}
                className="w-4 h-4 rounded text-[#6DF8FB] bg-[#1F1142] border-[#362168] focus:ring-0 cursor-pointer"
              />
            </div>
          </div>

          {/* Sticky Modal Footer */}
          <div className="pt-4 border-t border-[#362168] flex items-center justify-end gap-3 sticky bottom-0 bg-[#1F1142] py-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full text-xs font-bold text-slate-300 hover:text-white bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 transition-all cursor-pointer shadow-lg inline-flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isEditing ? "Save Host Changes" : "Register Host"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
