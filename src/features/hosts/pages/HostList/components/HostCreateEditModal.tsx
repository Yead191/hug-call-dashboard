import React, { useState, useMemo, useRef } from "react";
import {
  X,
  User,
  ShieldCheck,
  AlertCircle,
  Building2,
  FileCheck,
  Upload,
  Camera,
  Trash2,
  Eye,
  EyeOff,
  Sparkles,
  Send,
} from "lucide-react";
import {
  HostEntity,
  HostType,
  DocumentType,
  HostAccountStatus,
} from "@/features/shared/types";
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
      key={hostToEdit?.id ?? defaultAgencyId ?? "create-host"}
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
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Profile fields
  const [fullName, setFullName] = useState(hostToEdit?.fullName || "");
  const [username, setUsername] = useState(hostToEdit?.username || "");
  const [phone, setPhone] = useState(hostToEdit?.phone || "");
  const [email, setEmail] = useState(hostToEdit?.email || "");
  const [country, setCountry] = useState(hostToEdit?.country || "Bangladesh");
  const [avatarUrl, setAvatarUrl] = useState(hostToEdit?.avatarUrl || "");
  const [dateOfBirth, setDateOfBirth] = useState<string>(
    hostToEdit?.dateOfBirth || "2000-01-01"
  );

  // Affiliation
  const [hostType, setHostType] = useState<HostType>(
    hostToEdit?.hostType || (defaultAgencyId ? "UNDER_AGENCY" : "INDIVIDUAL")
  );
  const [agencyId, setAgencyId] = useState<string>(
    hostToEdit?.agencyId || defaultAgencyId || (agencies[0]?.id ?? "")
  );

  // Account & Security
  const [accountStatus, setAccountStatus] = useState<HostAccountStatus>(
    hostToEdit?.accountStatus || "active"
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [sendInvite, setSendInvite] = useState(true);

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
  const [verifyNowDirectly, setVerifyNowDirectly] = useState(
    hostToEdit?.verificationStatus === "approved"
  );

  // Validation
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Age calculation
  const age = useMemo(() => {
    if (!dateOfBirth) return null;
    // eslint-disable-next-line react-hooks/purity
    const diff = Date.now() - new Date(dateOfBirth).getTime();
    return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
  }, [dateOfBirth]);
  const isUnderage = age !== null && age < 18;

  // Strong password generator
  const generatePassword = () => {
    const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789!@#$%";
    let gen = "";
    for (let i = 0; i < 12; i++) {
      gen += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(gen);
    setShowPassword(true);
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy.password;
      return copy;
    });
  };

  // Avatar file upload handler
  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        avatar: "Please select a valid image file (JPG, PNG, or WebP).",
      }));
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        avatar: "Avatar image size must be under 3MB.",
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
        setErrors((prev) => {
          const copy = { ...prev };
          delete copy.avatar;
          return copy;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) newErrors.fullName = "Full name is required";
    if (!username.trim()) newErrors.username = "Username handle is required";
    if (!phone.trim()) newErrors.phone = "Phone number is required";

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }

    if (hostType === "UNDER_AGENCY" && !agencyId) {
      newErrors.agencyId = "Please select an agency affiliation";
    }

    if (!isEditing && !password.trim()) {
      newErrors.password = "Initial password is required for new host provisioning";
    } else if (password.trim() && password.length < 8) {
      newErrors.password = "Password must be at least 8 characters long";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload: Partial<HostEntity> = {
      fullName: fullName.trim(),
      username: username.trim().toLowerCase().replace(/^@/, ""),
      phone: phone.trim(),
      email: email.trim().toLowerCase() || `${username.trim().toLowerCase()}@hugcall.live`,
      country: country.trim(),
      avatarUrl:
        avatarUrl.trim() ||
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      hostType,
      agencyId: hostType === "UNDER_AGENCY" ? agencyId : undefined,
      accountStatus,
      documentType,
      documentImageUrl: documentImageUrl || undefined,
      documentBackImageUrl: documentBackImageUrl || undefined,
      dateOfBirth,
      ...(verifyNowDirectly
        ? { verificationStatus: "approved" as const }
        : {}),
    };

    onSubmit(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0c0326]/85 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-2xl max-h-[92vh] flex flex-col rounded-3xl bg-[#1F1142] border border-[#362168] shadow-2xl overflow-hidden z-10 animate-in fade-in-0 zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-[#362168] bg-[#130538]/70 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#6DF8FB]/15 border border-[#6DF8FB]/30 flex items-center justify-center text-[#6DF8FB]">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                {isEditing ? `Edit Creator: ${hostToEdit?.fullName}` : "Register New Host Creator"}
              </h3>
              <p className="text-xs text-slate-400">
                {isEditing
                  ? "Update creator profile, type affiliation, and status."
                  : "Provision a new live streaming talent account on HugCall."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-[#130538] hover:bg-[#2A1A50] border border-[#362168] text-slate-400 hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form & Scrollable Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 text-xs">
            {/* Section 1: Creator Affiliation Type */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-[#6DF8FB] uppercase tracking-wider block">
                1. Host Affiliation
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setHostType("INDIVIDUAL")}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                    hostType === "INDIVIDUAL"
                      ? "bg-[#6DF8FB]/10 border-[#6DF8FB] text-white shadow-[0_0_15px_rgba(109,248,251,0.15)]"
                      : "bg-[#130538] border-[#362168] text-slate-400 hover:text-white"
                  }`}
                >
                  <User className="w-5 h-5 text-purple-400 shrink-0" />
                  <div>
                    <div className="font-bold text-xs text-white">Individual Host</div>
                    <div className="text-[10px] text-slate-400">Self-operating independent creator</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setHostType("UNDER_AGENCY")}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                    hostType === "UNDER_AGENCY"
                      ? "bg-[#6DF8FB]/10 border-[#6DF8FB] text-white shadow-[0_0_15px_rgba(109,248,251,0.15)]"
                      : "bg-[#130538] border-[#362168] text-slate-400 hover:text-white"
                  }`}
                >
                  <Building2 className="w-5 h-5 text-pink-400 shrink-0" />
                  <div>
                    <div className="font-bold text-xs text-white">Under Agency</div>
                    <div className="text-[10px] text-slate-400">Managed & recruited by an agency</div>
                  </div>
                </button>
              </div>

              {hostType === "UNDER_AGENCY" && (
                <div className="space-y-1.5 pt-2">
                  <label className="text-slate-300 font-medium">Assign To Agency *</label>
                  <Select value={agencyId} onValueChange={setAgencyId}>
                    <SelectTrigger className="w-full bg-[#130538] border-[#362168] text-slate-200 rounded-xl">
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

            {/* Section 2: Avatar Upload & Basic Information */}
            <div className="space-y-4 pt-3 border-t border-[#362168]">
              <label className="text-xs font-bold text-[#6DF8FB] uppercase tracking-wider block">
                2. Profile & Identity
              </label>

              {/* Avatar Photo Upload Card */}
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#130538] border border-[#362168]">
                <div className="relative group shrink-0">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden border border-[#362168] bg-[#1F1142] flex items-center justify-center">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt="Host Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-8 h-8 text-slate-500" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="absolute inset-0 bg-black/60 rounded-2xl opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-bold transition-opacity cursor-pointer"
                  >
                    <Camera className="w-4 h-4 text-[#6DF8FB]" />
                  </button>
                </div>

                <div className="space-y-1 flex-1">
                  <div className="text-xs font-bold text-white">Profile Photo / Avatar</div>
                  <p className="text-[11px] text-slate-400">
                    Upload creator photo. JPG, PNG, or WebP up to 3MB.
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={handleAvatarFile}
                    />
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] rounded-xl transition-all cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#6DF8FB]" />
                      Upload Photo
                    </button>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAvatarUrl("")}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    )}
                  </div>
                  {errors.avatar && (
                    <p className="text-rose-400 text-[11px] pt-1">{errors.avatar}</p>
                  )}
                </div>
              </div>

              {/* Grid Form Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-300 font-medium">
                    Full Legal Name <span className="text-rose-400">*</span>
                  </label>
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
                  <label className="text-slate-300 font-medium">
                    Username Handle (@) <span className="text-rose-400">*</span>
                  </label>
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
                  <label className="text-slate-300 font-medium">
                    Phone Number <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="tel"
                    placeholder="+880 1700 000000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#130538] border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
                  />
                  {errors.phone && (
                    <p className="text-rose-400 text-[11px]">{errors.phone}</p>
                  )}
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
                  {errors.email && (
                    <p className="text-rose-400 text-[11px]">{errors.email}</p>
                  )}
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
                  <div className="flex items-center justify-between">
                    <label className="text-slate-300 font-medium">Date of Birth</label>
                    {age !== null && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          isUnderage
                            ? "bg-rose-500/15 border-rose-500/30 text-rose-300"
                            : "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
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
                <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>
                    Warning: Host date of birth indicates age is under 18 years. Live streaming policies mandate 18+.
                  </span>
                </div>
              )}
            </div>

            {/* Section 3: Account Access & Credentials */}
            <div className="space-y-3 pt-3 border-t border-[#362168]">
              <label className="text-xs font-bold text-[#6DF8FB] uppercase tracking-wider block">
                3. Account Access & Security
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Initial / New Password */}
                <div className="space-y-1 sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <label className="text-slate-300 font-medium">
                      {isEditing ? "New Password (Leave blank to keep unchanged)" : "Temporary Password"}
                      {!isEditing && <span className="text-rose-400"> *</span>}
                    </label>
                    <button
                      type="button"
                      onClick={generatePassword}
                      className="inline-flex items-center gap-1 text-[11px] text-[#6DF8FB] hover:underline font-bold cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Generate Strong
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={isEditing ? "••••••••••••" : "Minimum 8 characters"}
                      className="w-full pl-3.5 pr-10 py-2.5 text-xs bg-[#130538] border border-[#362168] rounded-xl text-white focus:outline-none focus:border-[#6DF8FB]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-rose-400 text-[11px]">{errors.password}</p>
                  )}
                </div>

                {/* Account Status */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-slate-300 font-medium">Account Status</label>
                  <Select
                    value={accountStatus}
                    onValueChange={(val) => setAccountStatus(val as HostAccountStatus)}
                  >
                    <SelectTrigger className="w-full bg-[#130538] border-[#362168] text-slate-200 rounded-xl">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1F1142] border-[#362168] text-slate-200">
                      <SelectItem value="active">Active (Full stream access)</SelectItem>
                      <SelectItem value="pending">Pending (Awaiting setup)</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                      <SelectItem value="banned">Banned</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Send Invitation Checkbox */}
                {!isEditing && (
                  <div className="sm:col-span-2 p-3.5 rounded-2xl bg-[#130538] border border-[#362168] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Send className="w-4 h-4 text-[#6DF8FB]" />
                      <div>
                        <div className="font-bold text-white text-xs">Dispatch Login Credentials</div>
                        <div className="text-[10px] text-slate-400">
                          Send automated welcome notification with temporary password to host email & SMS.
                        </div>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={sendInvite}
                      onChange={(e) => setSendInvite(e.target.checked)}
                      className="w-4 h-4 rounded text-[#6DF8FB] bg-[#1F1142] border-[#362168] focus:ring-0 cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Section 4: Identity Verification & Fast Approval */}
            <div className="space-y-4 pt-3 border-t border-[#362168]">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#6DF8FB] uppercase tracking-wider block">
                  4. Identity Document & Fast Verification
                </label>
                <span className="text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-full bg-[#130538] border border-[#362168]">
                  Optional for Admin Created
                </span>
              </div>

              {/* Single clean DocumentUpload — handles both Front & Back images and Document Type internally */}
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
                isOptional={true}
                isAdminCreation={true}
              />

              {/* Direct Manual Approval Option */}
              <div className="p-3.5 rounded-2xl bg-[#130538] border border-[#362168] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileCheck className="w-5 h-5 text-emerald-400" />
                  <div>
                    <div className="font-bold text-white text-xs">Direct Manual Approval</div>
                    <div className="text-[11px] text-slate-400">
                      Privileged admin override: immediately mark verification status as Approved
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
          </div>

          {/* Fixed Modal Footer — neatly separated outside scroll view */}
          <div className="shrink-0 p-4 sm:p-5 border-t border-[#362168] bg-[#130538]/90 backdrop-blur-sm flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full text-xs font-bold text-slate-300 hover:text-white bg-[#1F1142] hover:bg-[#2A1A50] border border-[#362168] transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 transition-all cursor-pointer shadow-[0_0_15px_rgba(109,248,251,0.25)] inline-flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isEditing ? "Save Host Changes" : "Register Host Creator"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HostCreateEditModal;
