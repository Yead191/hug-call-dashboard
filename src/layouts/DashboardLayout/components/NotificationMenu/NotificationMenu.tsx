import React from "react";
import * as Popover from "@radix-ui/react-popover";
import { Bell, CheckCheck, AlertTriangle, ShieldAlert, CheckCircle2, Info } from "lucide-react";
import { useGetNotificationsQuery, useMarkAllAsReadMutation } from "@/features/notifications/api/notificationsApi";
import { formatRelativeDate } from "@/lib/date";

export const NotificationMenu: React.FC = () => {
  const { data: response } = useGetNotificationsQuery();
  const [markAllRead] = useMarkAllAsReadMutation();

  const notifications = response?.data || [];
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getIcon = (type: string) => {
    switch (type) {
      case "WARNING":
        return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      case "SECURITY":
        return <ShieldAlert className="w-4 h-4 text-rose-400" />;
      case "SUCCESS":
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      default:
        return <Info className="w-4 h-4 text-sky-400" />;
    }
  };

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="relative p-2 rounded-lg text-slate-300 hover:text-white hover:bg-[#2A1A50] transition-colors cursor-pointer"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#6DF8FB] ring-2 ring-[#1F1142]" />
          )}
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="z-50 w-80 sm:w-96 rounded-2xl border border-[#362168] bg-[#1F1142] shadow-2xl overflow-hidden animate-in fade-in-0 zoom-in-95"
        >
          <div className="flex items-center justify-between p-4 border-b border-[#362168] bg-[#2A1A50]/50">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">Notifications</span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-[#6DF8FB]/15 text-[#6DF8FB] border border-[#6DF8FB]/30">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllRead()}
                className="text-xs text-slate-400 hover:text-[#6DF8FB] inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-[#362168]/40">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No notifications at this moment
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-3.5 flex items-start gap-3 hover:bg-[#2A1A50]/40 transition-colors ${
                    !notif.isRead ? "bg-[#2A1A50]/20" : ""
                  }`}
                >
                  <div className="p-1.5 rounded-lg bg-[#130538] border border-[#362168] shrink-0 mt-0.5">
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="text-xs font-semibold text-white leading-tight">
                      {notif.title}
                    </div>
                    <p className="text-xs text-slate-300 leading-normal line-clamp-2">
                      {notif.message}
                    </p>
                    <span className="text-[10px] text-slate-400">
                      {formatRelativeDate(notif.createdAt)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

export default NotificationMenu;
