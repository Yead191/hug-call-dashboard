import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch } from "@/app/store";
import { useLoginMutation, useLazyGetProfileQuery } from "@/api/authApi";
import { normalizeApiError } from "@/api/apiError";
import { logout as logoutAction, setCredentials, setTokens } from "../../slice/authSlice";
import { loginSchema, LoginFormData } from "../../schemas/auth.schemas";
import { ROUTES } from "@/routes/routePaths";
import { AppLogo } from "@/components/common/AppLogo";
import { isDashboardAllowedRole, mapProfileDtoToUser } from "@/types/auth.types";
import { getFirstAllowedAdminRoute, hasAdminPageAccess } from "@/lib/permissions";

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
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  const getSafeDestination = (user: ReturnType<typeof mapProfileDtoToUser>): string => {
    const from = (location.state as { from?: string })?.from;
    if (user.role === "SUB_ADMIN") {
      if (from && from.startsWith("/") && hasAdminPageAccess(user, from)) return from;
      return getFirstAllowedAdminRoute(user) ?? ROUTES.DASHBOARD;
    }
    return from && from.startsWith("/") && from !== ROUTES.LOGIN ? from : ROUTES.DASHBOARD;
  };

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setAuthError(null);

    try {
      const loginRes = await loginMutation({
        email: data.email.trim(),
        password: data.password,
      }).unwrap();

      if (!loginRes?.success || !loginRes.data?.accessToken || !loginRes.data?.refreshToken) {
        throw new Error(loginRes?.message || "Invalid authentication response.");
      }

      const { accessToken, refreshToken, role, agency } = loginRes.data;

      if (!isDashboardAllowedRole(role)) {
        throw new Error(
          "Access denied: Only Super Admin, Sub Admin, and Agency accounts can sign in."
        );
      }

      const rememberMe = Boolean(data.rememberMe);
      dispatch(setTokens({ accessToken, refreshToken, rememberMe }));

      const profileRes = await triggerGetProfile().unwrap();
      if (!profileRes?.success || !profileRes.data) {
        throw new Error(profileRes?.message || "Unable to load signed-in user profile.");
      }

      if (profileRes.data.isBanned) {
        throw new Error("Your account has been blocked. Contact the administrator.");
      }

      if (!isDashboardAllowedRole(profileRes.data.role)) {
        throw new Error(
          "Access denied: Only Super Admin, Sub Admin, and Agency accounts can access this dashboard."
        );
      }

      const profileUser = mapProfileDtoToUser(profileRes.data);
      const mappedUser = {
        ...profileUser,
        apiRole: profileRes.data.role ?? role,
        permissions: profileRes.data.permissions ?? loginRes.data.permissions,
        agencyId: profileRes.data.agency?._id ?? profileRes.data.agencyId ?? agency?._id,
        agencyName: profileRes.data.agency?.name ?? profileRes.data.agencyName ?? agency?.name,
        agencyStatus: profileRes.data.agency?.status ?? agency?.status,
        sellerStatus: profileRes.data.agency?.sellerStatus ?? profileRes.data.sellerStatus ?? agency?.sellerStatus,
      };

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
      navigate(getSafeDestination(mappedUser), { replace: true });
    } catch (err) {
      dispatch(logoutAction());
      const normalized = normalizeApiError(err);
      const message =
        normalized.errorType === "AGENCY_SUSPENDED"
          ? "Your agency is suspended or not active. Contact the administrator."
          : normalized.errorType === "USER_BANNED"
            ? "Your account has been blocked. Contact the administrator."
            : normalized.message;
      setAuthError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Brand Logo (Vertical: Favicon top, HugCall text bottom) */}
      <div className="flex flex-col items-center justify-center text-center space-y-1.5 pb-1">
        <AppLogo size="lg" orientation="vertical" linkToDashboard={false} />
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
          <label className="text-xs font-semibold text-slate-300">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-3.5 pointer-events-none" />
            <input
              type="email"
              {...register("email")}
              placeholder="Enter your email"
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
            <label className="text-xs font-semibold text-slate-300">Password</label>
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
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-rose-400 mt-1 px-3">{errors.password.message}</p>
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
          <label htmlFor="rememberMe" className="text-xs text-slate-300 cursor-pointer select-none">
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
    </div>
  );
};

export default LoginPage;
