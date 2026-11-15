import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Eye, EyeOff, Loader2, Lock, CheckCircle2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useResetPasswordMutation } from "@/api";
import { resetPasswordSchema, ResetPasswordFormData } from "../../schemas/auth.schemas";
import { ROUTES } from "@/routes/routePaths";
import { AppLogo } from "@/components/common/AppLogo";

export const ResetPasswordPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const token = (location.state as { code?: string })?.code || "mock-token";
  const email = (location.state as { email?: string })?.email;

  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  // eslint-disable-next-line react-hooks/incompatible-library
  const passwordValue = watch("password", "");

  const onSubmit = async (data: ResetPasswordFormData) => {
    try {
      await resetPassword({
        token,
        password: data.password,
      }).unwrap();
      toast.success("Account password reset successfully. Please log in.");
      navigate(ROUTES.LOGIN, { replace: true });
    } catch {
      toast.error("Failed to reset password. Please start the recovery process again.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Brand Logo (Vertical: Favicon top, HugCall text bottom) */}
      <div className="flex flex-col items-center justify-center text-center space-y-1.5 pb-1">
        <AppLogo
          size="lg"
          orientation="vertical"
          linkToDashboard={false}
        />
        <div className="pt-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Reset Account Password
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Choose a strong new password for{" "}
            <span className="text-white font-medium">{email || "your account"}</span>
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* New Password */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">
            New Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-3.5 pointer-events-none" />
            <input
              type={showPassword ? "text" : "password"}
              {...register("password")}
              placeholder="Min. 8 characters"
              className="w-full pl-11 pr-11 py-2.5 text-sm rounded-full bg-[#130538]/90 border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB] focus:ring-2 focus:ring-[#6DF8FB]/20 transition-all shadow-inner"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-3 text-slate-400 hover:text-white cursor-pointer transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-rose-400 mt-1 px-3">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Confirm New Password */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">
            Confirm New Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-3.5 pointer-events-none" />
            <input
              type={showConfirmPassword ? "text" : "password"}
              {...register("confirmPassword")}
              placeholder="Repeat your new password"
              className="w-full pl-11 pr-11 py-2.5 text-sm rounded-full bg-[#130538]/90 border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB] focus:ring-2 focus:ring-[#6DF8FB]/20 transition-all shadow-inner"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-3 text-slate-400 hover:text-white cursor-pointer transition-colors"
              aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
            >
              {showConfirmPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-xs text-rose-400 mt-1 px-3">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {/* Password Strength Requirement Pills */}
        <div className="p-3 rounded-2xl bg-[#130538]/50 border border-[#362168] space-y-1.5 text-[11px]">
          <div className="flex items-center gap-2 text-slate-300">
            <CheckCircle2
              className={`w-3.5 h-3.5 ${
                passwordValue.length >= 8 ? "text-emerald-400" : "text-slate-500"
              }`}
            />
            <span>At least 8 characters length</span>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-[#6DF8FB] hover:bg-[#86fbfe] text-[#130538] font-bold text-sm shadow-[0_0_20px_rgba(109,248,251,0.3)] hover:shadow-[0_0_30px_rgba(109,248,251,0.5)] transition-all cursor-pointer disabled:opacity-60"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#130538]" />
          ) : (
            <span>Update Account Password</span>
          )}
        </button>

        {/* Back Link */}
        <div className="text-center pt-2">
          <Link
            to={ROUTES.LOGIN}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#6DF8FB] transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Cancel & Return to Sign In
          </Link>
        </div>
      </form>
    </div>
  );
};

export default ResetPasswordPage;
