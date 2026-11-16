import React, { useState, useRef } from "react";
import { X, Building2, Eye, EyeOff, Sparkles, Upload, Camera, Trash2, CheckCircle2 } from "lucide-react";
import { AgencyEntity, DocumentType, AgencyAccountStatus } from "@/features/shared/types";
import { AgencyFormData } from "../types/agency.types";
import { DocumentUpload } from "@/components/common/DocumentUpload";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AgencyCreateEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  agencyToEdit?: AgencyEntity | null;
  onSubmit: (data: AgencyFormData, isEdit: boolean) => void;
}

const AgencyFormContent: React.FC<{
  agencyToEdit?: AgencyEntity | null;
  onClose: () => void;
  onSubmit: (data: AgencyFormData, isEdit: boolean) => void;
}> = ({ agencyToEdit, onClose, onSubmit }) => {
  const isEdit = Boolean(agencyToEdit);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [name, setName] = useState(agencyToEdit?.name ?? "");
  const [ownerName, setOwnerName] = useState(agencyToEdit?.ownerName ?? "");
  const [email, setEmail] = useState(agencyToEdit?.email ?? "");
  const [phone, setPhone] = useState(agencyToEdit?.phone ?? "");
  const [country, setCountry] = useState(agencyToEdit?.country ?? "Bangladesh");
  const [address, setAddress] = useState(agencyToEdit?.address ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(agencyToEdit?.dateOfBirth ?? "");
  const [logoUrl, setLogoUrl] = useState(agencyToEdit?.logoUrl ?? "");
  const [commissionRate, setCommissionRate] = useState<number>(agencyToEdit?.commissionRate ?? 10);
  const [accountStatus, setAccountStatus] = useState<AgencyAccountStatus>(agencyToEdit?.accountStatus ?? "active");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Verification state (Front & Back documents)
  const [documentType, setDocumentType] = useState<DocumentType>(agencyToEdit?.documentType ?? "NID");
  const [documentImageUrl, setDocumentImageUrl] = useState(agencyToEdit?.documentImageUrl ?? "");
  const [documentBackImageUrl, setDocumentBackImageUrl] = useState(agencyToEdit?.documentBackImageUrl ?? "");
  const [verifyNow, setVerifyNow] = useState(agencyToEdit?.verificationStatus === "approved");

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const generatePassword = () => {
    const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789!@#$%";
    let gen = "";
    for (let i = 0; i < 12; i++) {
      gen += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(gen);
    setShowPassword(true);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setLogoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!name.trim()) newErrors.name = "Agency name is required";
    if (!ownerName.trim()) newErrors.ownerName = "Owner name is required";
    if (!email.trim()) {
      newErrors.email = "Email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Invalid email format";
    }
    if (!phone.trim()) newErrors.phone = "Phone number is required";
    if (!isEdit && !password.trim()) {
      newErrors.password = "Initial password is required";
    } else if (!isEdit && password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit(
      {
        name: name.trim(),
        ownerName: ownerName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        country,
        address: address.trim(),
        dateOfBirth: dateOfBirth || undefined,
        logoUrl: logoUrl || undefined,
        commissionRate,
        password: password.trim() || undefined,
        accountStatus,
        documentType,
        documentImageUrl: documentImageUrl || undefined,
        documentBackImageUrl: documentBackImageUrl || undefined,
        verifyNow,
      },
      isEdit
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="fixed inset-0 bg-[#0c0326]/80 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#1F1142] border border-[#362168] shadow-2xl p-6 sm:p-8 space-y-6 z-10">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#362168] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-[#6DF8FB]">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                {isEdit ? "Edit Agency Profile" : "Register Agency"}
              </h3>
              <p className="text-xs text-slate-400">
                {isEdit
                  ? "Update agency credentials, commission structure, and verification."
                  : "Provision a new talent recruitment hub on HugCall."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#2A1A50] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Logo & Agency Branding */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#130538] border border-[#362168]">
            <div className="relative group shrink-0">
              <div className="w-16 h-16 rounded-2xl overflow-hidden border border-[#362168] bg-[#1F1142] flex items-center justify-center">
                {logoUrl ? (
                  <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <Building2 className="w-8 h-8 text-slate-500" />
                )}
              </div>
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="absolute inset-0 bg-black/60 rounded-2xl opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-bold transition-opacity cursor-pointer"
              >
                <Camera className="w-4 h-4 text-[#6DF8FB]" />
              </button>
            </div>

            <div className="space-y-1 flex-1">
              <div className="text-xs font-bold text-white">Agency Logo / Avatar</div>
              <p className="text-[11px] text-slate-400">Recommended 200x200 PNG or JPG.</p>
              <div className="flex items-center gap-2 pt-1">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLogoUpload}
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] rounded-xl transition-all cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-[#6DF8FB]" />
                  Upload
                </button>
                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => setLogoUrl("")}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Section 1: Basic Information */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#6DF8FB] uppercase tracking-wider">
              1. Basic Information
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">
                  Agency Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Star Agency"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-[#130538] border border-[#362168] rounded-xl text-white focus:outline-none focus:border-[#6DF8FB]"
                />
                {errors.name && <p className="text-xs text-rose-400">{errors.name}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">
                  Owner / Manager Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Ayesha Rahman"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-[#130538] border border-[#362168] rounded-xl text-white focus:outline-none focus:border-[#6DF8FB]"
                />
                {errors.ownerName && <p className="text-xs text-rose-400">{errors.ownerName}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">
                  Email Address <span className="text-rose-400">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contact@staragency.com"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-[#130538] border border-[#362168] rounded-xl text-white focus:outline-none focus:border-[#6DF8FB]"
                />
                {errors.email && <p className="text-xs text-rose-400">{errors.email}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">
                  Phone Number <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 1711 000000"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-[#130538] border border-[#362168] rounded-xl text-white focus:outline-none focus:border-[#6DF8FB]"
                />
                {errors.phone && <p className="text-xs text-rose-400">{errors.phone}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Bangladesh"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-[#130538] border border-[#362168] rounded-xl text-white focus:outline-none focus:border-[#6DF8FB]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Owner Date of Birth</label>
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-[#130538] border border-[#362168] rounded-xl text-white focus:outline-none focus:border-[#6DF8FB]"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-bold text-slate-300">Office / City Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Gulshan-2, Dhaka"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-[#130538] border border-[#362168] rounded-xl text-white focus:outline-none focus:border-[#6DF8FB]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Account Access & Commission */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#6DF8FB] uppercase tracking-wider">
              2. Account & Commission Policy
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Temporary Password */}
              <div className="space-y-1 sm:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300">
                    {isEdit ? "New Password (Leave blank to keep unchanged)" : "Temporary Password"}
                    {!isEdit && <span className="text-rose-400"> *</span>}
                  </label>
                  <button
                    type="button"
                    onClick={generatePassword}
                    className="inline-flex items-center gap-1 text-xs text-[#6DF8FB] hover:underline font-bold cursor-pointer"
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
                    placeholder={isEdit ? "••••••••••••" : "Minimum 8 characters"}
                    className="w-full pl-3.5 pr-10 py-2 text-xs sm:text-sm bg-[#130538] border border-[#362168] rounded-xl text-white focus:outline-none focus:border-[#6DF8FB]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-rose-400">{errors.password}</p>}
              </div>

              {/* Commission Rate */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300">Commission Rate (%)</label>
                  <span className="text-xs font-bold text-[#6DF8FB]">{commissionRate}%</span>
                </div>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-[#130538] border border-[#362168] rounded-xl text-white focus:outline-none focus:border-[#6DF8FB]"
                />
              </div>

              {/* Account Status */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Account Status</label>
                <Select
                  value={accountStatus}
                  onValueChange={(val) => setAccountStatus(val as AgencyAccountStatus)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                    <SelectItem value="banned">Banned</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Section 3: Identity Verification (Single Document) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#6DF8FB] uppercase tracking-wider">
              3. Identity Document & Fast Verification
            </h4>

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
            />

            {/* Verify Now Checkbox */}
            <div className="p-3.5 rounded-2xl bg-[#130538] border border-[#362168] flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Verify now directly
                </div>
                <p className="text-[11px] text-slate-400">
                  Admin-privileged: approve verification immediately without sending to queue.
                </p>
              </div>
              <input
                type="checkbox"
                checked={verifyNow}
                onChange={(e) => setVerifyNow(e.target.checked)}
                className="w-4 h-4 accent-[#6DF8FB] rounded cursor-pointer"
              />
            </div>
          </div>

          {/* Sticky Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#362168]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-xs font-medium text-slate-300 hover:text-white bg-[#2A1A50] hover:bg-[#362168] rounded-full transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full shadow-[0_0_15px_rgba(109,248,251,0.3)] transition-all cursor-pointer"
            >
              {isEdit ? "Save Changes" : "Register Agency"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const AgencyCreateEditModal: React.FC<AgencyCreateEditModalProps> = ({
  isOpen,
  onClose,
  agencyToEdit,
  onSubmit,
}) => {
  if (!isOpen) return null;
  return (
    <AgencyFormContent
      key={agencyToEdit?.id ?? "create"}
      agencyToEdit={agencyToEdit}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
};
