import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, Mail, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useForgotPasswordMutation } from "@/api";
import { forgotPasswordSchema, ForgotPasswordFormData } from "../../schemas/auth.schemas";
import { ROUTES } from "@/routes/routePaths";
import { AppLogo } from "@/components/common/AppLogo";

export const ForgotPasswordPage: React.FC = () => {
  const [forgotPassword, { isLoading, isSuccess }] = useForgotPasswordMutation();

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
      toast.success("Password recovery instructions dispatched.");
    } catch {
      toast.error("Unable to process request. Please try again.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Brand Logo & Heading Inside Card */}
      {/* Brand Logo (Vertical: Favicon top, HugCall text bottom) */}
      <div className="flex flex-col items-center justify-center text-center space-y-1.5 pb-1">
        <AppLogo
          size="lg"
          orientation="vertical"
          linkToDashboard={false}
        />
        <div className="pt-2">
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
            Reset Password
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Enter your account email to receive security recovery credentials
          </p>
        </div>
      </div>

      {isSuccess ? (
        <div className="space-y-4 pt-1">
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs leading-relaxed flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-400" />
            <div>
              <span className="font-bold block mb-0.5">Instructions Dispatched</span>
              If an active administrator account exists for this address, a secured password recovery link has been sent.
            </div>
          </div>

          <Link
            to={ROUTES.LOGIN}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#2A1A50] hover:bg-[#362168] text-white text-xs font-bold border border-[#362168] transition-all cursor-pointer shadow-md"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Account Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
              <input
                type="email"
                {...register("email")}
                placeholder="name@hugcall.com"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl bg-[#130538]/90 border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB] focus:ring-2 focus:ring-[#6DF8FB]/20 transition-all shadow-inner"
              />
            </div>
            {errors.email && (
              <p className="text-xs text-rose-400 mt-1">{errors.email.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#6DF8FB] hover:bg-[#86fbfe] text-[#0A0A1E] font-extrabold text-sm shadow-[0_0_20px_rgba(109,248,251,0.3)] hover:shadow-[0_0_30px_rgba(109,248,251,0.5)] transition-all cursor-pointer disabled:opacity-60"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span>Send Recovery Link</span>
            )}
          </button>

          <div className="text-center pt-2">
            <Link
              to={ROUTES.LOGIN}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#6DF8FB] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Sign In
            </Link>
          </div>
        </form>
      )}
    </div>
  );
};

export default ForgotPasswordPage;
