import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/app/store";
import { baseApi } from "@/api";
import { useGetProfileQuery } from "@/api/authApi";
import { normalizeApiError } from "@/api/apiError";
import { logout, setLoading, setUser } from "@/features/auth/slice/authSlice";
import { authStorage } from "@/services/auth/auth-storage";
import { isDashboardAllowedRole, mapProfileDtoToUser } from "@/types/auth.types";

export const AuthInitializer: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const dispatch = useAppDispatch();
  const { authMode, accessToken, refreshToken, isLoading, user } = useAppSelector(
    (state) => state.auth
  );
  const shouldHydrate = authMode === "api" && Boolean(accessToken || refreshToken);
  const profileQuery = useGetProfileQuery(undefined, { skip: !shouldHydrate });
  const lastErrorRef = useRef<unknown>(null);
  const userRef = useRef(user);

  useEffect(() => {
    return authStorage.subscribeToLogout(() => {
      dispatch(logout());
      dispatch(baseApi.util.resetApiState());
    });
  }, [dispatch]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    const response = profileQuery.data;
    if (!response?.success || !response.data) return;

    if (response.data.isBanned) {
      dispatch(logout());
      dispatch(baseApi.util.resetApiState());
      toast.error("Your account has been blocked. Contact the administrator.");
      return;
    }

    if (!isDashboardAllowedRole(response.data.role)) {
      dispatch(logout());
      dispatch(baseApi.util.resetApiState());
      toast.error("Access denied: Dashboard access is restricted to Admin and Agency roles.");
      return;
    }

    const profileUser = mapProfileDtoToUser(response.data);
    dispatch(setUser({
      ...profileUser,
      agencyId: profileUser.agencyId ?? userRef.current?.agencyId,
      agencyName: profileUser.agencyName ?? userRef.current?.agencyName,
      agencyStatus: profileUser.agencyStatus ?? userRef.current?.agencyStatus,
      sellerStatus: profileUser.sellerStatus ?? userRef.current?.sellerStatus,
    }));
  }, [dispatch, profileQuery.data]);

  useEffect(() => {
    if (!shouldHydrate || !profileQuery.isError) return;
    if (lastErrorRef.current === profileQuery.error) return;
    lastErrorRef.current = profileQuery.error;

    const normalized = normalizeApiError(profileQuery.error);
    if (isLoading) {
      dispatch(logout());
      dispatch(baseApi.util.resetApiState());
    }
    toast.error(normalized.errorType === "USER_BANNED"
      ? "Your account has been blocked. Contact the administrator."
      : normalized.message, { id: "session-expired" });
  }, [dispatch, isLoading, profileQuery.error, profileQuery.isError, shouldHydrate]);

  useEffect(() => {
    if (!shouldHydrate && isLoading) dispatch(setLoading(false));
  }, [dispatch, isLoading, shouldHydrate]);

  return <>{children}</>;
};
