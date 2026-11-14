import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { useForgotPasswordMutation } from "../../api/authApi";
import { forgotPasswordSchema, ForgotPasswordFormData } from "../../schemas/auth.schemas";
import { ROUTES } from "@/routes/routePaths";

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
      toast.success("Password reset instructions sent to your email.");
    } catch {
      toast.error("Unable to process request. Please try again.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold tracking-tight text-white">
          Reset Password
        </h2>
        <p className="text-xs text-slate-400">
          Enter your account email to receive security recovery credentials
        </p>
      </div>

      {isSuccess ? (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs leading-relaxed">
            If an active administrator account exists for this address, a secured password recovery link has been dispatched.
          </div>
          <Link
            to={ROUTES.LOGIN}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-[#2A1A50] hover:bg-[#362168] text-white text-xs font-semibold border border-[#362168] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">
              Account Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="email"
                {...register("email")}
                placeholder="name@hugcall.com"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-[#130538] border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB] focus:ring-1 focus:ring-[#6DF8FB] transition-all"
              />
            </div>
            {errors.email && (
              <p className="text-xs text-rose-400 mt-1">{errors.email.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#6DF8FB] hover:bg-[#56dbe0] text-[#0A0A1E] font-bold text-sm shadow-lg shadow-[#6DF8FB]/20 transition-all cursor-pointer disabled:opacity-60"
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            Send Recovery Link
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
