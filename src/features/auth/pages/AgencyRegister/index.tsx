import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { AppLogo } from "@/components/common/AppLogo";
import { ROUTES } from "@/routes/routePaths";
import { DEMO_USERS } from "@/mocks/data/mockUsers";
import { registerAgencyAccount } from "../../mock/agencyAccounts";
import { agencyRegisterSchema, AgencyRegisterFormData } from "../../schemas/auth.schemas";

const fieldClass =
  "w-full px-4 py-2.5 text-sm rounded-full bg-[#130538]/90 border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB] focus:ring-2 focus:ring-[#6DF8FB]/20 transition-all shadow-inner";

export const AgencyRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AgencyRegisterFormData>({
    resolver: zodResolver(agencyRegisterSchema),
  });

  const onSubmit = (data: AgencyRegisterFormData) => {
    const email = data.email.trim().toLowerCase();
    const existing = DEMO_USERS[email];
    if (existing && existing.role !== "AGENCY") {
      toast.error("This email already belongs to an operator account.");
      return;
    }

    setIsSubmitting(true);
    try {
      registerAgencyAccount(data);
      toast.success("4-digit code sent to your email.");
      navigate(ROUTES.VERIFY_EMAIL, { state: { email } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit the application.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center text-center space-y-1.5 pb-1">
        <AppLogo size="lg" orientation="vertical" linkToDashboard={false} />
        <div className="pt-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Apply as an agency</h2>
          <p className="text-xs text-slate-400 mt-1">
            Create the agency login. Email verification comes next. An admin approves the workspace after that.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <Field label="Agency name" error={errors.agencyName?.message}>
          <input {...register("agencyName")} placeholder="Enter your agency name" className={fieldClass} />
        </Field>
        <Field label="Owner name" error={errors.ownerName?.message}>
          <input {...register("ownerName")} placeholder="Your name" className={fieldClass} />
        </Field>
        <Field label="Phone" error={errors.phone?.message}>
          <input {...register("phone")} placeholder="+880 1700 000000" className={fieldClass} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-3.5 pointer-events-none" />
            <input
              type="email"
              {...register("email")}
              placeholder="name@agency.com"
              className={`${fieldClass} pl-11`}
            />
          </div>
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-3.5 pointer-events-none" />
            <input
              type={showPassword ? "text" : "password"}
              {...register("password")}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              className={`${fieldClass} pl-11 pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              className="absolute right-4 top-3 text-slate-400 hover:text-white cursor-pointer"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </Field>
        <Field label="Confirm password" error={errors.confirmPassword?.message}>
          <input
            type={showPassword ? "text" : "password"}
            {...register("confirmPassword")}
            placeholder="Repeat the password"
            autoComplete="new-password"
            className={fieldClass}
          />
        </Field>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-[#6DF8FB] hover:bg-[#86fbfe] text-[#130538] font-bold text-sm shadow-[0_0_20px_rgba(109,248,251,0.3)] transition-all cursor-pointer disabled:opacity-60"
        >
          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Create agency login</span>}
        </button>
      </form>

      <p className="text-center text-xs text-slate-400">
        Already verified?{" "}
        <Link to={ROUTES.LOGIN} className="text-[#6DF8FB] hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </div>
  );
};

const Field: React.FC<{ label: string; error?: string; children: React.ReactNode }> = ({
  label,
  error,
  children,
}) => (
  <div className="space-y-1.5">
    <label className="text-xs font-semibold text-slate-300">{label}</label>
    {children}
    {error && <p className="text-xs text-rose-400 px-3">{error}</p>}
  </div>
);

export default AgencyRegisterPage;
