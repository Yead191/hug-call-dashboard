import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Crown,
  Sliders,
  Building2,
} from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch } from "@/app/store";
import { setCredentials } from "../../slice/authSlice";
import { DEMO_USERS } from "@/mocks/data/mockUsers";
import { loginSchema, LoginFormData } from "../../schemas/auth.schemas";
import { ROUTES } from "@/routes/routePaths";
import { AppLogo } from "@/components/common/AppLogo";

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

  const performLogin = (email: string, password?: string) => {
    setIsLoading(true);
    const demo = DEMO_USERS[email.toLowerCase()];
    if (!demo || (password !== undefined && demo.passwordHash !== password)) {
      setIsLoading(false);
      toast.error(
        password === undefined
          ? "Account not recognized. Try one of the demo accounts below."
          : "Email or password is incorrect."
      );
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
    performLogin(data.email, data.password);
  };

  const handleQuickSwitch = (email: string) => {
    setValue("email", email);
    setValue("password", "Password123!");
    performLogin(email);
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
            Sign In to HugCall
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Enterprise Administration & Partner Workspace
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email Address */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">
            Email Address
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

        {/* Password */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-1">
            <label className="text-xs font-semibold text-slate-300">
              Password
            </label>
            <Link
              to={ROUTES.FORGOT_PASSWORD}
              className="text-xs text-[#6DF8FB] hover:underline transition-colors font-medium"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-3.5 pointer-events-none" />
            <input
              type={showPassword ? "text" : "password"}
              {...register("password")}
              placeholder="••••••••••••"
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

        {/* Remember Session */}
        <div className="flex items-center gap-2 pt-0.5 px-1">
          <input
            type="checkbox"
            id="rememberMe"
            {...register("rememberMe")}
            className="w-4 h-4 rounded bg-[#130538] border-[#362168] text-[#6DF8FB] focus:ring-0 cursor-pointer"
          />
          <label
            htmlFor="rememberMe"
            className="text-xs text-slate-300 cursor-pointer select-none"
          >
            Remember session on this device
          </label>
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
            <span>Sign In to Dashboard</span>
          )}
        </button>
      </form>

      {/* 1-Click Instant Demo Role Switcher */}
      <div className="pt-4 border-t border-[#362168]/70 space-y-2.5">
        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#6DF8FB]" />
            Instant 1-Click Role Login
          </span>
          <span className="text-[10px] text-slate-500 font-normal">Demo</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {/* Super Admin */}
          <button
            type="button"
            onClick={() => handleQuickSwitch("superadmin@hugcall.com")}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-[#2A1A50]/70 hover:bg-[#2A1A50] border border-[#362168] hover:border-[#6DF8FB]/50 text-slate-200 hover:text-[#6DF8FB] transition-all cursor-pointer group shadow-sm text-center"
          >
            <Crown className="w-3.5 h-3.5 text-[#6DF8FB] group-hover:scale-110 transition-transform shrink-0" />
            <span className="text-xs font-bold leading-tight">Super Admin</span>
          </button>

          {/* Operations Admin */}
          <button
            type="button"
            onClick={() => handleQuickSwitch("admin@hugcall.com")}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-[#2A1A50]/70 hover:bg-[#2A1A50] border border-[#362168] hover:border-[#A78BFA]/60 text-slate-200 hover:text-[#A78BFA] transition-all cursor-pointer group shadow-sm text-center"
          >
            <Sliders className="w-3.5 h-3.5 text-[#A78BFA] group-hover:scale-110 transition-transform shrink-0" />
            <span className="text-xs font-bold leading-tight">Operations</span>
          </button>

          {/* Agency Portal */}
          <button
            type="button"
            onClick={() => handleQuickSwitch("agency@hugcall.com")}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-[#2A1A50]/70 hover:bg-[#2A1A50] border border-[#362168] hover:border-emerald-400/60 text-slate-200 hover:text-emerald-400 transition-all cursor-pointer group shadow-sm text-center"
          >
            <Building2 className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform shrink-0" />
            <span className="text-xs font-bold leading-tight">Agency</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
