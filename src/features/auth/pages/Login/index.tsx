import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch } from "@/app/store";
import { setCredentials } from "../../slice/authSlice";
import { DEMO_USERS } from "@/mocks/data/mockUsers";
import { loginSchema, LoginFormData } from "../../schemas/auth.schemas";
import { ROUTES } from "@/routes/routePaths";

export const LoginPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "superadmin@hugcall.com",
      password: "Password123!",
      rememberMe: true,
    },
  });

  const performLogin = (email: string) => {
    setIsLoading(true);
    const demo = DEMO_USERS[email.toLowerCase()];
    if (!demo) {
      setIsLoading(false);
      toast.error("Account not recognized. Try one of the demo accounts below.");
      return;
    }

    const { passwordHash: _, ...safeUser } = demo;
    dispatch(setCredentials({ user: safeUser }));
    toast.success(`Welcome back, ${safeUser.fullName}! (${safeUser.role.replace("_", " ")})`);

    const from = (location.state as { from?: string })?.from;
    const destination =
      from && from.startsWith("/") && from !== ROUTES.LOGIN ? from : ROUTES.DASHBOARD;

    setIsLoading(false);
    navigate(destination, { replace: true });
  };

  const onSubmit = (data: LoginFormData) => {
    performLogin(data.email);
  };

  const handleQuickSwitch = (email: string) => {
    setValue("email", email);
    setValue("password", "Password123!");
    performLogin(email);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-center sm:text-left">
        <h2 className="text-xl font-bold tracking-tight text-white">
          Sign In to HugCall
        </h2>
        <p className="text-xs text-slate-400">
          Select a role or enter your administrator credentials
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-300">
            Email Address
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

        {/* Password */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-300">
              Password
            </label>
            <Link
              to={ROUTES.FORGOT_PASSWORD}
              className="text-xs text-[#6DF8FB] hover:underline"
            >
              Forgot?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type={showPassword ? "text" : "password"}
              {...register("password")}
              placeholder="••••••••••••"
              className="w-full pl-9 pr-10 py-2 text-sm rounded-xl bg-[#130538] border border-[#362168] text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB] focus:ring-1 focus:ring-[#6DF8FB] transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-white cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-rose-400 mt-1">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Remember me */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="rememberMe"
            {...register("rememberMe")}
            className="w-4 h-4 rounded bg-[#130538] border-[#362168] text-[#6DF8FB] focus:ring-0 cursor-pointer"
          />
          <label htmlFor="rememberMe" className="text-xs text-slate-300 cursor-pointer">
            Remember session on this device
          </label>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#6DF8FB] hover:bg-[#56dbe0] text-[#0A0A1E] font-bold text-sm shadow-lg shadow-[#6DF8FB]/20 transition-all cursor-pointer disabled:opacity-60"
        >
          {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
          Authenticate Session
        </button>
      </form>

      {/* 1-Click Instant Demo Login Buttons */}
      <div className="pt-4 border-t border-[#362168]/70">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
          <ShieldCheck className="w-3.5 h-3.5 text-[#6DF8FB]" />
          Instant 1-Click Role Login:
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleQuickSwitch("superadmin@hugcall.com")}
            className="py-2 px-2 rounded-lg bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] text-[11px] font-bold text-slate-200 hover:text-[#6DF8FB] transition-colors cursor-pointer text-center"
          >
            Super Admin
          </button>
          <button
            type="button"
            onClick={() => handleQuickSwitch("admin@hugcall.com")}
            className="py-2 px-2 rounded-lg bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] text-[11px] font-bold text-slate-200 hover:text-[#6DF8FB] transition-colors cursor-pointer text-center"
          >
            Operations
          </button>
          <button
            type="button"
            onClick={() => handleQuickSwitch("agency@hugcall.com")}
            className="py-2 px-2 rounded-lg bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] text-[11px] font-bold text-slate-200 hover:text-[#6DF8FB] transition-colors cursor-pointer text-center"
          >
            Agency Portal
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
