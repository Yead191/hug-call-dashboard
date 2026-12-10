import { useState } from "react";
import type { FormEvent } from "react";
import { Eye, EyeOff, LoaderCircle, Shield, X } from "lucide-react";
import { normalizeApiError } from "@/api/apiError";
import type { AdminPermissionOption, AdminEntity } from "../types/admin.types";
import type { CreateSubAdminInput, SubAdminInput, UpdateSubAdminInput } from "@/api/adminApi";
import { AdminPermissionSelector } from "./AdminPermissionSelector";

interface AdminCreateEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminToEdit?: AdminEntity | null;
  permissionOptions: AdminPermissionOption[];
  permissionsLoading: boolean;
  permissionsError: boolean;
  onRetryPermissions: () => void;
  onSubmit: (data: SubAdminInput, isEdit: boolean) => Promise<void>;
}

export function AdminCreateEditModal({
  isOpen,
  onClose,
  adminToEdit,
  permissionOptions,
  permissionsLoading,
  permissionsError,
  onRetryPermissions,
  onSubmit,
}: AdminCreateEditModalProps) {
  const isEdit = Boolean(adminToEdit);
  const [name, setName] = useState(() => adminToEdit?.name ?? "");
  const [email, setEmail] = useState(() => adminToEdit?.email ?? "");
  const [password, setPassword] = useState("");
  const [permissions, setPermissions] = useState<SubAdminInput["permissions"]>(
    () => adminToEdit?.permissions ?? []
  );
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2 || trimmedName.length > 60) {
      nextErrors.name = "Name must be between 2 and 60 characters.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if ((!isEdit && !password) || (password && (password.length < 6 || password.length > 72))) {
      nextErrors.password = isEdit
        ? "Password must be between 6 and 72 characters."
        : "Password must be between 6 and 72 characters.";
    }
    if (permissionsError || !permissionOptions.length) {
      setFormError("Permission options must load successfully before saving.");
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0 && !permissionsError && permissionOptions.length > 0;
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    if (!validate() || isSaving) return;

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    let payload: SubAdminInput;
    if (adminToEdit) {
      payload = {
        permissions,
        ...(normalizedName !== adminToEdit.name ? { name: normalizedName } : {}),
        ...(normalizedEmail !== adminToEdit.email ? { email: normalizedEmail } : {}),
        ...(password ? { password } : {}),
      } satisfies UpdateSubAdminInput;
    } else {
      payload = {
        name: normalizedName,
        email: normalizedEmail,
        password,
        permissions,
      } satisfies CreateSubAdminInput;
    }

    setIsSaving(true);
    try {
      await onSubmit(payload, isEdit);
      onClose();
    } catch (error) {
      const normalized = normalizeApiError(error);
      const fieldErrors = { ...normalized.fieldErrors };
      if (normalized.errorType === "EMAIL_TAKEN" || normalized.status === 409) {
        fieldErrors.email = ["This email is already in use."];
      }
      const mappedErrors: Record<string, string> = {};
      Object.entries(fieldErrors).forEach(([field, messages]) => {
        const key = field.split(".").pop() ?? field;
        if (["name", "email", "password", "permissions"].includes(key)) {
          mappedErrors[key] = messages[0] ?? normalized.message;
        }
      });
      setErrors(mappedErrors);
      setFormError(
        Object.keys(mappedErrors).length === 0 ? normalized.message : ""
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-[#09021c]/80 backdrop-blur-sm"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="sub-admin-modal-title"
        className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#493274] bg-[#1b0b3b] shadow-2xl"
      >
        <header className="flex items-start justify-between border-b border-[#362168] px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cyan-300/20 bg-cyan-400/10 text-cyan-200">
              <Shield className="h-5 w-5" />
            </span>
            <div>
              <h2 id="sub-admin-modal-title" className="text-base font-bold text-white">
                {isEdit ? "Edit sub admin" : "Add sub admin"}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Set account details and choose the dashboard pages they can access.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
          <div className="space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
            {formError && (
              <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-200">
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Name" error={errors.name}>
                <input
                  autoFocus
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  maxLength={60}
                  placeholder="Full name"
                  className={inputClass(Boolean(errors.name))}
                />
              </Field>
              <Field label="Email" error={errors.email}>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  placeholder="name@company.com"
                  className={inputClass(Boolean(errors.email))}
                />
              </Field>
              <Field
                label={isEdit ? "New password (optional)" : "Password"}
                error={errors.password}
                className="sm:col-span-2"
                hint={isEdit ? "Leave empty to keep the current password." : "Use 6–72 characters."}
              >
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="new-password"
                    maxLength={72}
                    placeholder={isEdit ? "Leave empty to keep unchanged" : "Set a secure password"}
                    className={`${inputClass(Boolean(errors.password))} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((shown) => !shown)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 grid w-11 place-items-center text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </Field>
            </div>

            <div className="border-t border-[#362168] pt-5">
              {permissionsLoading ? (
                <div className="flex items-center gap-2 py-8 text-xs text-slate-400">
                  <LoaderCircle className="h-4 w-4 animate-spin" /> Loading page permissions…
                </div>
              ) : permissionsError ? (
                <div className="rounded-xl border border-rose-400/20 bg-rose-500/[0.06] p-4">
                  <p className="text-xs text-rose-200">Could not load page permissions.</p>
                  <button type="button" onClick={onRetryPermissions} className="mt-2 text-xs font-semibold text-cyan-200 hover:underline">
                    Try again
                  </button>
                </div>
              ) : (
                <AdminPermissionSelector
                  options={permissionOptions}
                  selectedPermissions={permissions}
                  onChange={setPermissions}
                />
              )}
              {errors.permissions && <p className="mt-2 text-xs text-rose-300">{errors.permissions}</p>}
            </div>
          </div>

          <footer className="flex items-center justify-end gap-2 border-t border-[#362168] bg-[#16082f] px-5 py-4 sm:px-6">
            <button type="button" onClick={onClose} disabled={isSaving} className="rounded-xl border border-[#493274] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5 disabled:opacity-50">
              Cancel
            </button>
            <button type="submit" disabled={isSaving || permissionsLoading || permissionsError} className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-bold text-[#130538] transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-50">
              {isSaving && <LoaderCircle className="h-4 w-4 animate-spin" />}
              {isSaving ? "Saving…" : isEdit ? "Save changes" : "Create sub admin"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

function Field({
  label,
  error,
  hint,
  className = "",
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block space-y-1.5 ${className}`}>
      <span className="text-xs font-semibold text-slate-300">{label}</span>
      {children}
      {hint && !error && <span className="block text-[11px] text-slate-500">{hint}</span>}
      {error && <span role="alert" className="block text-[11px] text-rose-300">{error}</span>}
    </label>
  );
}

function inputClass(hasError: boolean) {
  return `h-10 w-full rounded-xl border bg-[#100526] px-3 text-sm text-white outline-none placeholder:text-slate-600 focus:ring-2 ${
    hasError
      ? "border-rose-400/50 focus:border-rose-300 focus:ring-rose-300/10"
      : "border-[#362168] focus:border-cyan-300/50 focus:ring-cyan-300/10"
  }`;
}
