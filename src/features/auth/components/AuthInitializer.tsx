import React, { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/app/store";
import { baseApi } from "@/api";
import { useLazyGetProfileQuery } from "@/api/authApi";
import { normalizeApiError } from "@/api/apiError";
import {
  logout,
  setLoading,
  setUser,
} from "@/features/auth/slice/authSlice";
import { authStorage } from "@/services/auth/auth-storage";
import {
  isDashboardAllowedRole,
  mapProfileDtoToUser,
} from "@/types/auth.types";

export const AuthInitializer: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const dispatch = useAppDispatch();
  const { authMode, accessToken, refreshToken, user } = useAppSelector(
    (state) => state.auth
  );
  const [triggerGetProfile] = useLazyGetProfileQuery();
  const hasHydratedRef = useRef(false);

  // Sync logout events across browser tabs
  useEffect(() => {
    return authStorage.subscribeToLogout(() => {
      dispatch(logout());
      dispatch(baseApi.util.resetApiState());
    });
  }, [dispatch]);

  // Hydrate authenticated user profile from GET /user/profile on boot
  useEffect(() => {
    if (hasHydratedRef.current) return;
    if (authMode !== "api" || (!accessToken && !refreshToken)) {
      return;
    }
    if (user) {
      hasHydratedRef.current = true;
      dispatch(setLoading(false));
      return;
    }

    hasHydratedRef.current = true;
    let cancelled = false;

    const hydrateSession = async () => {
      try {
        const res = await triggerGetProfile().unwrap();
        if (cancelled) return;

        if (!res?.success || !res.data) {
          throw new Error(res?.message || "Unable to verify user session.");
        }

        if (res.data.isBanned) {
          throw new Error("Your account has been banned. Contact support.");
        }

        if (!isDashboardAllowedRole(res.data.role)) {
          throw new Error(
            "Access denied: Dashboard access is restricted to Admin and Agency roles."
          );
        }

        dispatch(setUser(mapProfileDtoToUser(res.data)));
      } catch (err) {
        if (cancelled) return;
        const normalized = normalizeApiError(err);
        dispatch(logout());
        dispatch(baseApi.util.resetApiState());
        toast.error(normalized.message);
      }
    };

    void hydrateSession();

    return () => {
      cancelled = true;
      // StrictMode runs effect cleanup and setup again in development. Allow
      // the second setup to start/observe the session hydration request.
      hasHydratedRef.current = false;
    };
  }, [authMode, accessToken, refreshToken, user, dispatch, triggerGetProfile]);

  return <>{children}</>;
};
