import React, { useMemo, useState } from "react";
import { Eye, EyeOff, UserPlus, X } from "lucide-react";
import { DocumentUpload } from "@/components/common/DocumentUpload";
import { DocumentType } from "@/features/shared/types";
import { getHosts } from "@/features/shared/mock/mockData";

export interface AgencyHostRegistration {
  fullName: string;
  username: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  documentType: DocumentType;
  documentImageUrl: string;
  documentBackImageUrl?: string;
}

interface RegisterHostModalProps {
  isOpen: boolean;
  agencyName: string;
  onClose: () => void;
  onSubmit: (data: AgencyHostRegistration) => void;
}

function ageFrom(dateOfBirth: string): number | null {
  if (!dateOfBirth) return null;
  const diff = Date.now() - new Date(dateOfBirth).getTime();
  return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
}

export const RegisterHostModal: React.FC<RegisterHostModalProps> = ({
  isOpen,
  agencyName,
  onClose,
  onSubmit,
}) => {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [documentType, setDocumentType] = useState<DocumentType>("NID");
  const [documentImageUrl, setDocumentImageUrl] = useState("");
  const [documentBackImageUrl, setDocumentBackImageUrl] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const age = useMemo(() => ageFrom(dateOfBirth), [dateOfBirth]);

  if (!isOpen) return null;

  const validate = () => {
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = "Full name is required.";
    if (!username.trim()) next.username = "Username is required.";
    if (!phone.trim() || phone.trim().length < 6) next.phone = "A phone number is required.";
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Enter a valid email.";
    }
    if (password.length < 8) next.password = "Password must be at least 8 characters.";
    if (password !== confirmPassword) next.confirmPassword = "Passwords do not match.";
    if (!dateOfBirth) next.dateOfBirth = "Date of birth is required.";
    else if (age !== null && age < 18) next.dateOfBirth = "Host must be 18 or older.";
    if (!documentImageUrl) next.document = "Upload the front of the NID or passport.";
    if (documentType === "NID" && !documentBackImageUrl) {
      next.document = "NID needs both the front and the back.";
    }

    const handle = username.trim().toLowerCase().replace(/^@/, "");
    const phoneValue = phone.trim();
    const emailValue = email.trim().toLowerCase();
    const taken = getHosts().some(
      (host) =>
        host.username.toLowerCase() === handle ||
        host.phone === phoneValue ||
        (emailValue && host.email.toLowerCase() === emailValue)
    );
    if (taken) next.username = "This username, phone, or email is already on HugCall.";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    onSubmit({
      fullName: fullName.trim(),
      username: username.trim().toLowerCase().replace(/^@/, ""),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      dateOfBirth,
      documentType,
      documentImageUrl,
      documentBackImageUrl: documentBackImageUrl || undefined,
    });
  };

  const fieldClass =
    "w-full rounded-xl bg-[#130538] border border-[#362168] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#6DF8FB]";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <button type="button" className="fixed inset-0 bg-[#0c0326]/85" onClick={onClose} aria-label="Close" />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#362168] bg-[#1F1142] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#362168] bg-[#130538]/70 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-white">Register a host</h2>
            <p className="text-xs text-slate-400">
              {agencyName} submits the account. Admin verifies the identity.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#362168] bg-[#130538] text-slate-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs text-slate-300">
              Full name
              <input className={fieldClass} value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Farhana Akter" />
              {errors.fullName && <span className="text-rose-300">{errors.fullName}</span>}
            </label>
            <label className="space-y-1 text-xs text-slate-300">
              Username
              <input className={fieldClass} value={username} onChange={(e) => setUsername(e.target.value)} placeholder="farhana" />
              {errors.username && <span className="text-rose-300">{errors.username}</span>}
            </label>
            <label className="space-y-1 text-xs text-slate-300">
              Phone
              <input className={fieldClass} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 17..." />
              {errors.phone && <span className="text-rose-300">{errors.phone}</span>}
            </label>
            <label className="space-y-1 text-xs text-slate-300">
              Email
              <input className={fieldClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@email.com" />
              {errors.email && <span className="text-rose-300">{errors.email}</span>}
            </label>
            <label className="space-y-1 text-xs text-slate-300">
              Password
              <span className="relative block">
                <input
                  className={`${fieldClass} pr-10`}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
              {errors.password && <span className="text-rose-300">{errors.password}</span>}
            </label>
            <label className="space-y-1 text-xs text-slate-300">
              Confirm password
              <input
                className={fieldClass}
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {errors.confirmPassword && <span className="text-rose-300">{errors.confirmPassword}</span>}
            </label>
            <label className="space-y-1 text-xs text-slate-300 sm:col-span-2">
              Date of birth
              <input className={fieldClass} type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} />
              {errors.dateOfBirth && <span className="text-rose-300">{errors.dateOfBirth}</span>}
            </label>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-300">Identity document</p>
            <DocumentUpload
              documentType={documentType}
              onTypeChange={setDocumentType}
              frontImageUrl={documentImageUrl}
              backImageUrl={documentBackImageUrl}
              onFrontImageChange={setDocumentImageUrl}
              onBackImageChange={setDocumentBackImageUrl}
              onFrontRemove={() => setDocumentImageUrl("")}
              onBackRemove={() => setDocumentBackImageUrl("")}
            />
            {errors.document && <p className="text-xs text-rose-300">{errors.document}</p>}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#362168] px-5 py-4">
          <button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-xs font-bold text-slate-300">
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#6DF8FB] px-5 py-2 text-xs font-bold text-[#130538]"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Register host
          </button>
        </div>
      </form>
    </div>
  );
};
