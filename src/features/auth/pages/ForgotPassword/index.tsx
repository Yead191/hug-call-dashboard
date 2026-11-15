import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { useForgotPasswordMutation } from "@/api";
import { forgotPasswordSchema, ForgotPasswordFormData } from "../../schemas/auth.schemas";
import { ROUTES } from "@/routes/routePaths";
import { AppLogo } from "@/components/common/AppLogo";

export const ForgotPasswordPage: React.FC = () => {
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    try {
      await forgotPassword(data).unwrap();
      toast.success("4-digit security code sent to your email.");
      navigate(ROUTES.VERIFY_OTP, { state: { email: data.email } });
    } catch {
      toast.error("Unable to process request. Please try again.");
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
            Forgot Password
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Enter your account email to receive a 4-digit verification code
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email Field */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">
            Account Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-3.5 pointer-events-none" />
            <input
              type="email"
              {...register("email")}
              placeholder="name@hugcall.com"
              className="w-full pl-11 pr-4 py-2.5 text-sm rounded-full bg-[#130538]/90 border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB] focus:ring-2 focus:ring-[#6DF8FB]/20 transition-all shadow-inner"
            />
          </div>
          {errors.email && (
            <p className="text-xs text-rose-400 mt-1 px-3">{errors.email.message}</p>
          )}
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
            <span>Continue to Verification</span>
          )}
        </button>

        {/* Back to Sign In */}
        <div className="text-center pt-2">
          <Link
            to={ROUTES.LOGIN}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#6DF8FB] transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Sign In
          </Link>
        </div>
      </form>
    </div>
  );
};

export default ForgotPasswordPage;
