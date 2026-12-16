import { useEffect, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { useNavigate } from "react-router-dom";
import { Bell, Building2, CheckCheck, UserRound } from "lucide-react";
import { io } from "socket.io-client";
import { toast } from "sonner";
import {
  notificationsApi,
  useGetAdminNotificationsQuery,
  useGetNotificationsQuery,
  useMarkAdminNotificationReadMutation,
  useMarkAllAdminNotificationsReadMutation,
  useMarkAllAsReadMutation,
} from "@/api";
import { API_TAGS } from "@/api/apiTags";
import { normalizeApiError } from "@/api/apiError";
import { APP_CONFIG } from "@/config/app.config";
import { useAppDispatch } from "@/app/store";
import { useAuth } from "@/hooks/useAuth";
import { formatAdminNotificationTime, getAdminNotificationDestination, isAdminNotification } from "@/features/admin-notifications/utils";
import { formatRelativeDate } from "@/lib/date";
import { ROUTES } from "@/routes/routePaths";

const ADMIN_FEED_QUERY = { page: 1, limit: 10 } as const;

export const NotificationMenu: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { role, accessToken, hasPermission } = useAuth();
  const isAdminFeed = role === "SUPER_ADMIN" || role === "SUB_ADMIN";
  const [open, setOpen] = useState(false);
  const adminQuery = useGetAdminNotificationsQuery(ADMIN_FEED_QUERY, {
    skip: !isAdminFeed,
  });
  const refetchAdminNotifications = adminQuery.refetch;
  const appQuery = useGetNotificationsQuery(undefined, { skip: isAdminFeed });
  const [markAdminRead] = useMarkAdminNotificationReadMutation();
  const [markAllAdminRead, markAllAdminState] = useMarkAllAdminNotificationsReadMutation();
  const [markAllAppRead] = useMarkAllAsReadMutation();

  const adminNotifications = adminQuery.currentData?.data.notifications ?? [];
  const adminUnreadCount = adminQuery.currentData?.data.unreadCount ?? 0;
  const appNotifications = appQuery.currentData?.data ?? [];
  const appUnreadCount = appNotifications.filter((item) => !item.isRead).length;
  const unreadCount = isAdminFeed ? adminUnreadCount : appUnreadCount;

  useEffect(() => {
    if (!isAdminFeed || !accessToken) return;

    const socket = io(new URL(APP_CONFIG.apiUrl).origin, {
      auth: { token: accessToken },
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      timeout: 10000,
    });
    let refreshRequested = false;

    const onConnect = () => {
      dispatch(
        notificationsApi.util.invalidateTags([
          { type: API_TAGS.AdminNotification, id: "LIST" },
        ])
      );
    };
    const onConnectError = () => {
      if (refreshRequested) return;
      refreshRequested = true;
      void refetchAdminNotifications();
    };
    const onNewNotification = (payload: unknown) => {
      const eventPayload =
        payload && typeof payload === "object" && "data" in payload
          ? (payload as { data: unknown }).data
          : payload;
      if (!isAdminNotification(eventPayload)) return;

      dispatch(
        notificationsApi.util.updateQueryData(
          "getAdminNotifications",
          ADMIN_FEED_QUERY,
          (draft) => {
            const alreadyPresent = draft.data.notifications.some(
              (item) => item._id === eventPayload._id
            );
            if (alreadyPresent) return;
            draft.data.notifications.unshift(eventPayload);
            draft.data.notifications = draft.data.notifications.slice(0, ADMIN_FEED_QUERY.limit);
            draft.data.unreadCount += eventPayload.read ? 0 : 1;
          }
        )
      );
      dispatch(
        notificationsApi.util.invalidateTags([
          { type: API_TAGS.AdminNotification, id: "LIST" },
        ])
      );
      toast.info(eventPayload.text);
    };

    socket.on("connect", onConnect);
    socket.on("connect_error", onConnectError);
    socket.on("admin-notification:new", onNewNotification);
    return () => {
      socket.off("connect", onConnect);
      socket.off("connect_error", onConnectError);
      socket.off("admin-notification:new", onNewNotification);
      socket.disconnect();
    };
  }, [accessToken, dispatch, isAdminFeed, refetchAdminNotifications]);

  const openAdminNotification = async (id: string) => {
    const notification = adminNotifications.find((item) => item._id === id);
    if (!notification) return;
    const destination = getAdminNotificationDestination(notification);
    const canOpen =
      notification.screen === "HOST"
        ? hasPermission("verification:view")
        : notification.screen === "AGENCY"
          ? hasPermission("agencies:view")
          : false;

    if (!notification.read) {
      try {
        await markAdminRead(id).unwrap();
      } catch (error) {
        toast.error(normalizeApiError(error).message);
      }
    }

    setOpen(false);
    if (!destination) {
      toast.info("This notification has no linked dashboard record.");
    } else if (!canOpen) {
      toast.error("You don't have access to this page.");
    } else {
      navigate(destination);
    }
  };

  const markAllRead = async () => {
    try {
      if (isAdminFeed) {
        await markAllAdminRead().unwrap();
      } else {
        await markAllAppRead().unwrap();
      }
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="relative cursor-pointer rounded-lg p-2 text-slate-300 transition-colors hover:bg-[#2A1A50] hover:text-white"
          aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-rose-500 px-1 text-center text-[9px] font-bold leading-4 text-white ring-2 ring-[#1F1142]">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="z-50 w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-2xl animate-in fade-in-0 zoom-in-95"
        >
          <div className="flex items-center justify-between border-b border-[#362168] bg-[#2A1A50]/50 p-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">Notifications</span>
              {unreadCount > 0 && (
                <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-100">
                  {unreadCount.toLocaleString()} unread
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => void markAllRead()}
                disabled={markAllAdminState.isLoading}
                className="inline-flex items-center gap-1 text-[11px] text-slate-400 transition-colors hover:text-cyan-100 disabled:opacity-50"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-[22rem] divide-y divide-[#362168]/50 overflow-y-auto">
            {isAdminFeed ? (
              adminQuery.isError && !adminQuery.currentData ? (
                <div className="p-5 text-center text-xs text-rose-200">
                  {normalizeApiError(adminQuery.error).message}
                  <button
                    type="button"
                    onClick={() => void refetchAdminNotifications()}
                    className="ml-1 font-bold text-cyan-100"
                  >
                    Retry
                  </button>
                </div>
              ) : adminQuery.isLoading && !adminQuery.currentData ? (
                <div className="p-6 text-center text-xs text-slate-400">Loading notifications…</div>
              ) : adminNotifications.length ? (
                adminNotifications.map((notification) => {
                  const isHost = notification.screen === "HOST";
                  const Icon = isHost ? UserRound : Building2;
                  return (
                    <button
                      key={notification._id}
                      type="button"
                      onClick={() => void openAdminNotification(notification._id)}
                      className={`flex w-full items-start gap-3 p-3.5 text-left transition hover:bg-[#2A1A50]/50 ${
                        notification.read ? "" : "bg-cyan-300/[0.035]"
                      }`}
                    >
                      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#362168] bg-[#130538] text-cyan-100">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-xs leading-relaxed ${notification.read ? "text-slate-300" : "font-semibold text-white"}`}>
                          {notification.text}
                        </span>
                        <span className="mt-1 block text-[10px] text-slate-500">
                          {formatAdminNotificationTime(notification.createdAt)}
                        </span>
                      </span>
                      {!notification.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-cyan-300" />}
                    </button>
                  );
                })
              ) : (
                <div className="p-7 text-center text-xs text-slate-400">No notifications at this moment.</div>
              )
            ) : appNotifications.length ? (
              appNotifications.slice(0, 10).map((notification) => (
                <div
                  key={notification.id}
                  className={`flex items-start gap-3 p-3.5 transition-colors hover:bg-[#2A1A50]/40 ${
                    !notification.isRead ? "bg-[#2A1A50]/20" : ""
                  }`}
                >
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#362168] bg-[#130538] text-cyan-100">
                    <Bell className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold leading-tight text-white">{notification.title}</span>
                    <span className="mt-1 block line-clamp-2 text-xs leading-normal text-slate-300">{notification.message}</span>
                    <span className="mt-1 block text-[10px] text-slate-400">{formatRelativeDate(notification.createdAt)}</span>
                  </span>
                  {!notification.isRead && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-cyan-300" />}
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-slate-400">No notifications at this moment.</div>
            )}
          </div>

          {isAdminFeed && (
            <div className="border-t border-[#362168] p-2">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate(ROUTES.NOTIFICATIONS);
                }}
                className="w-full rounded-lg px-3 py-2 text-center text-xs font-semibold text-cyan-100 transition hover:bg-[#2A1A50]"
              >
                See all notifications
              </button>
            </div>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

export default NotificationMenu;
