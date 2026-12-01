import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch } from "@/app/store";
import { APP_CONFIG } from "@/config/app.config";
import { useLoginMutation, useLazyGetProfileQuery } from "@/api/authApi";
import { normalizeApiError } from "@/api/apiError";
import {
  logout as logoutAction,
  setCredentials,
  setTokens,
} from "../../slice/authSlice";
import { DEMO_USERS, getDemoSession } from "@/mocks/data/mockUsers";
import { loginSchema, LoginFormData } from "../../schemas/auth.schemas";
import { ROUTES } from "@/routes/routePaths";
import { AppLogo } from "@/components/common/AppLogo";
import {
  isDashboardAllowedRole,
  mapProfileDtoToUser,
} from "@/types/auth.types";

export const LoginPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [loginMutation] = useLoginMutation();
  const [triggerGetProfile] = useLazyGetProfileQuery();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  const getSafeDestination = (): string => {
    const from = (location.state as { from?: string })?.from;
    return from && from.startsWith("/") && from !== ROUTES.LOGIN
      ? from
      : ROUTES.DASHBOARD;
  };

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setAuthError(null);

    try {
      const loginRes = await loginMutation({
        email: data.email.trim(),
        password: data.password,
      }).unwrap();

      if (
        !loginRes?.success ||
        !loginRes.data?.accessToken ||
        !loginRes.data?.refreshToken
      ) {
        throw new Error(loginRes?.message || "Invalid authentication response.");
      }

      const { accessToken, refreshToken, role } = loginRes.data;

      if (!isDashboardAllowedRole(role)) {
        throw new Error(
          "Access denied: Only Super Admin, Sub Admin, and Agency accounts can sign in."
        );
      }

      const rememberMe = Boolean(data.rememberMe);
      dispatch(setTokens({ accessToken, refreshToken, rememberMe }));

      const profileRes = await triggerGetProfile().unwrap();
      if (!profileRes?.success || !profileRes.data) {
        throw new Error(
          profileRes?.message || "Unable to load signed-in user profile."
        );
      }

      if (profileRes.data.isBanned) {
        throw new Error(
          "Your account has been banned. Please contact system administration."
        );
      }

      if (!isDashboardAllowedRole(profileRes.data.role)) {
        throw new Error(
          "Access denied: Only Super Admin, Sub Admin, and Agency accounts can access this dashboard."
        );
      }

      const mappedUser = mapProfileDtoToUser(profileRes.data);

      dispatch(
        setCredentials({
          user: mappedUser,
          accessToken,
          refreshToken,
          authMode: "api",
          rememberMe,
        })
      );

      toast.success(
        `Welcome back, ${mappedUser.fullName}! (${mappedUser.role.replace(/_/g, " ")})`
      );
      navigate(getSafeDestination(), { replace: true });
    } catch (err) {
      dispatch(logoutAction());
      const normalized = normalizeApiError(err);
      setAuthError(normalized.message);
      toast.error(normalized.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoSwitch = (email: string) => {
    setAuthError(null);
    const normalized = email.trim().toLowerCase();
    setValue("email", email);
    setValue("password", "Password123!");

    const demo = DEMO_USERS[normalized];
    const safeUser = demo ? getDemoSession(normalized) : null;
    if (!safeUser) {
      toast.error("Demo account unavailable.");
      return;
    }

    dispatch(setCredentials({ user: safeUser, authMode: "demo" }));
    toast.success(
      `Welcome back, ${safeUser.fullName}! (${safeUser.role.replace(/_/g, " ")})`
    );
    navigate(getSafeDestination(), { replace: true });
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

      {authError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          <span>{authError}</span>
        </div>
      )}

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
              placeholder="admin@example.com"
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

      <p className="text-center text-xs text-slate-400">
        Running an agency?{" "}
        <Link to={ROUTES.APPLY} className="text-[#6DF8FB] hover:underline font-medium">
          Apply as an agency
        </Link>
      </p>

      {/* 1-Click Instant Demo Role Switcher (Available when mock mode is enabled) */}
      {APP_CONFIG.enableMockApi && (
        <div className="pt-4 border-t border-[#362168]/70 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
            <span>Instant 1-Click Role Login</span>
            <span className="text-[10px] text-slate-500 font-normal">Offline Demo</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemoSwitch("superadmin@hugcall.com")}
              className="py-2.5 px-3 rounded-full bg-[#2A1A50]/70 hover:bg-[#2A1A50] border border-[#362168] hover:border-[#6DF8FB]/50 text-xs font-bold leading-tight text-slate-200 hover:text-[#6DF8FB] transition-all cursor-pointer text-center"
            >
              Super Admin
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoSwitch("admin@hugcall.com")}
              className="py-2.5 px-3 rounded-full bg-[#2A1A50]/70 hover:bg-[#2A1A50] border border-[#362168] hover:border-[#A78BFA]/60 text-xs font-bold leading-tight text-slate-200 hover:text-[#A78BFA] transition-all cursor-pointer text-center"
            >
              Full admin
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoSwitch("fatima.safety@hugcall.com")}
              className="py-2.5 px-3 rounded-full bg-[#2A1A50]/70 hover:bg-[#2A1A50] border border-[#362168] hover:border-amber-300/60 text-xs font-bold leading-tight text-slate-200 hover:text-amber-200 transition-all cursor-pointer text-center"
            >
              Limited admin
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoSwitch("agency@hugcall.com")}
              className="py-2.5 px-3 rounded-full bg-[#2A1A50]/70 hover:bg-[#2A1A50] border border-[#362168] hover:border-emerald-300/60 text-xs font-bold leading-tight text-slate-200 hover:text-emerald-200 transition-all cursor-pointer text-center"
            >
              Agency
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
