import React, { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Building2, FileImage, Loader2, Mail, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { useRegisterAgencyMutation } from "@/api/agencyRegistrationApi";
import { normalizeApiError } from "@/api/apiError";
import { AppLogo } from "@/components/common/AppLogo";
import { ROUTES } from "@/routes/routePaths";
import {
  agencyRegistrationSchema,
  AgencyRegistrationFormData,
} from "../../schemas/auth.schemas";

const fieldClass =
  "w-full rounded-xl border border-[#362168] bg-[#130538]/90 px-4 py-3 text-sm text-white shadow-inner transition placeholder:text-slate-500 focus:border-[#6DF8FB] focus:outline-none focus:ring-2 focus:ring-[#6DF8FB]/20";

const fieldForApiPath: Record<string, keyof AgencyRegistrationFormData> = {
  name: "agencyName",
  agencyName: "agencyName",
  ownerName: "ownerName",
  email: "email",
  contact: "contact",
  nidNumber: "nidNumber",
  tinNumber: "tinNumber",
  nidFront: "nidFront",
  nidBack: "nidBack",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getErrorBody(error: unknown): Record<string, unknown> {
  if (!isRecord(error) || !isRecord(error.data)) return {};
  return error.data;
}

export const AgencyRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [registerAgency, { isLoading }] = useRegisterAgencyMutation();
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [duplicateMessage, setDuplicateMessage] = useState<string | null>(null);
  const [approvedEmailExists, setApprovedEmailExists] = useState(false);

  const frontPreview = useMemo(
    () => (frontFile ? URL.createObjectURL(frontFile) : null),
    [frontFile]
  );
  const backPreview = useMemo(
    () => (backFile ? URL.createObjectURL(backFile) : null),
    [backFile]
  );

  useEffect(() => {
    return () => {
      if (frontPreview) URL.revokeObjectURL(frontPreview);
      if (backPreview) URL.revokeObjectURL(backPreview);
    };
  }, [backPreview, frontPreview]);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<AgencyRegistrationFormData>({
    resolver: zodResolver(agencyRegistrationSchema),
    mode: "onTouched",
    defaultValues: {
      ownerName: "",
      email: "",
      contact: "",
      agencyName: "",
      nidNumber: "",
      tinNumber: "",
    },
  });

  const onSubmit = async (data: AgencyRegistrationFormData) => {
    setDuplicateMessage(null);
    setApprovedEmailExists(false);

    const formData = new FormData();
    formData.append("ownerName", data.ownerName.trim());
    formData.append("email", data.email.trim().toLowerCase());
    formData.append("contact", data.contact.trim());
    formData.append("name", data.agencyName.trim());
    formData.append("nidNumber", data.nidNumber.trim());
    if (data.tinNumber.trim()) formData.append("tinNumber", data.tinNumber.trim());
    formData.append("nidFront", data.nidFront);
    formData.append("nidBack", data.nidBack);

    try {
      const response = await registerAgency(formData).unwrap();
      const email = response.data.email.trim().toLowerCase();
      sessionStorage.setItem("agency-registration-email", email);
      sessionStorage.removeItem("agency-registration-name");
      toast.success("Registration received. Check your email for the verification code.");
      navigate(ROUTES.VERIFY_EMAIL, { state: { email }, replace: true });
    } catch (requestError) {
      const body = getErrorBody(requestError);
      const normalized = normalizeApiError(requestError);
      const errorType = typeof body.errorType === "string" ? body.errorType : normalized.errorType;
      const data = isRecord(body.data) ? body.data : {};
      let message = normalized.message;

      if (errorType === "VALIDATION_ERROR") {
        for (const detail of normalized.errorMessages ?? []) {
          const segments = detail.path.split(/[.[\]]+/).filter(Boolean);
          const field = fieldForApiPath[segments[segments.length - 1] ?? ""];
          if (field) setError(field, { type: "server", message: detail.message });
        }
      } else if (errorType === "AGENCY_APPLICATION_EXISTS") {
        const status = typeof data.status === "string" ? data.status : "";
        message =
          status === "APPROVED"
            ? "An agency application with this email is already approved. Sign in to continue."
            : status
              ? `An agency application with this email already exists (${status.toLowerCase()}).`
              : "An agency application with this email already exists.";
        setError("email", { type: "server", message });
        setDuplicateMessage(message);
        setApprovedEmailExists(status === "APPROVED");
      } else if (errorType === "AGENCY_EMAIL_IN_USE") {
        message = "This email cannot be used for agency registration. Please use another email.";
        setError("email", { type: "server", message });
      } else if (normalized.status === 429) {
        message = "Too many attempts. Please try again in 15 minutes.";
      } else if (errorType === "USER_BANNED" || errorType === "USER_SUSPENDED") {
        message = "This account is banned or suspended and cannot register an agency.";
      }

      toast.error(message);
    }
  };

  const handleFileChange = (
    field: "nidFront" | "nidBack",
    file: File | undefined
  ) => {
    clearErrors(field);
    if (field === "nidFront") setFrontFile(file ?? null);
    else setBackFile(file ?? null);
    if (file) setValue(field, file, { shouldDirty: true, shouldValidate: true });
    else setValue(field, new File([], ""), { shouldDirty: true, shouldValidate: true });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col items-center text-center">
        <AppLogo size="lg" orientation="vertical" linkToDashboard={false} />
        <div className="pt-3">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-2xl border border-[#6DF8FB]/20 bg-[#6DF8FB]/10 text-[#6DF8FB]">
            <Building2 className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            Register your agency
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Submit your agency details and verify your email before admin review.
          </p>
        </div>
      </header>

      {duplicateMessage && (
        <div
          role="alert"
          className="rounded-xl border border-amber-400/20 bg-amber-400/[0.07] p-3 text-xs text-amber-100"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div>
              <p>{duplicateMessage}</p>
              {approvedEmailExists && (
                <Link
                  to={ROUTES.LOGIN}
                  className="mt-1 inline-block font-semibold text-[#6DF8FB] underline underline-offset-2"
                >
                  Sign in
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Agency name" error={errors.agencyName?.message}>
            <input
              {...register("agencyName")}
              className={fieldClass}
              placeholder="Your agency name"
              maxLength={60}
              autoComplete="organization"
            />
          </Field>
          <Field label="Owner name" error={errors.ownerName?.message}>
            <input
              {...register("ownerName")}
              className={fieldClass}
              placeholder="Full name"
              maxLength={60}
              autoComplete="name"
            />
          </Field>
          <Field label="Email address" error={errors.email?.message}>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
              <input
                {...register("email")}
                type="email"
                className={`${fieldClass} pl-10`}
                placeholder="name@example.com"
                autoComplete="email"
              />
            </div>
          </Field>
          <Field label="Contact number" error={errors.contact?.message}>
            <input
              {...register("contact")}
              className={fieldClass}
              placeholder="+880 1700 000000"
              maxLength={20}
              autoComplete="tel"
            />
          </Field>
          <Field label="NID number" error={errors.nidNumber?.message}>
            <input
              {...register("nidNumber")}
              className={fieldClass}
              placeholder="10-17 digit number"
              inputMode="numeric"
              maxLength={17}
            />
          </Field>
          <Field label="TIN number" hint="Optional" error={errors.tinNumber?.message}>
            <input
              {...register("tinNumber")}
              className={fieldClass}
              placeholder="9-15 digit number"
              inputMode="numeric"
              maxLength={15}
            />
          </Field>
        </div>

        <div className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-white">Identity documents</h2>
            <p className="mt-1 text-[11px] text-slate-400">
              Upload clear PNG, JPG, or WebP images. Maximum 5 MB each.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <DocumentField
              label="NID front"
              preview={frontPreview}
              error={errors.nidFront?.message}
              onChange={(file) => handleFileChange("nidFront", file)}
            />
            <DocumentField
              label="NID back"
              preview={backPreview}
              error={errors.nidBack?.message}
              onChange={(file) => handleFileChange("nidBack", file)}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#6DF8FB] px-6 py-3 text-sm font-bold text-[#130538] shadow-[0_0_20px_rgba(109,248,251,0.2)] transition hover:bg-[#86fbfe] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit application"}
        </button>
      </form>

      <p className="text-center text-xs text-slate-400">
        Already have an account?{" "}
        <Link to={ROUTES.LOGIN} className="font-medium text-[#6DF8FB] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
};

const Field: React.FC<{
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}> = ({ label, hint, error, children }) => (
  <div className="min-w-0 space-y-1.5">
    <div className="flex items-center justify-between gap-2">
      <label className="text-xs font-semibold text-slate-300">{label}</label>
      {hint && <span className="text-[10px] text-slate-500">{hint}</span>}
    </div>
    {children}
    {error && <p className="px-1 text-[11px] text-rose-300">{error}</p>}
  </div>
);

const DocumentField: React.FC<{
  label: string;
  preview: string | null;
  error?: string;
  onChange: (file: File | undefined) => void;
}> = ({ label, preview, error, onChange }) => {
  const inputId = `agency-${label.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="text-xs font-semibold text-slate-300">
        {label}
      </label>
      <label
        htmlFor={inputId}
        className="group flex min-h-28 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#493274] bg-[#130538]/60 transition hover:border-[#6DF8FB]/60 hover:bg-[#130538]/90"
      >
        {preview ? (
          <img src={preview} alt={`${label} preview`} className="h-28 w-full object-contain p-2" />
        ) : (
          <span className="flex flex-col items-center gap-2 px-4 py-5 text-center">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.05] text-[#6DF8FB]">
              <UploadCloud className="h-4 w-4" />
            </span>
            <span className="text-[11px] text-slate-400">
              <span className="font-semibold text-slate-200">Choose image</span>
              <br />
              PNG, JPG or WebP
            </span>
          </span>
        )}
      </label>
      <input
        id={inputId}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        onChange={(event) => onChange(event.target.files?.[0])}
      />
      {preview && (
        <p className="flex items-center gap-1 truncate text-[10px] text-emerald-300">
          <FileImage className="h-3 w-3 shrink-0" />
          Image selected
        </p>
      )}
      {error && <p className="px-1 text-[11px] text-rose-300">{error}</p>}
    </div>
  );
};

export default AgencyRegisterPage;
