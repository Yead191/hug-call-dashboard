import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Bell, Check, CheckCheck, RefreshCw, UserRound } from "lucide-react";
import { toast } from "sonner";
import {
  useGetAdminNotificationsQuery,
  useMarkAdminNotificationReadMutation,
  useMarkAllAdminNotificationsReadMutation,
} from "@/api/notificationsApi";
import { normalizeApiError } from "@/api/apiError";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { ErrorState } from "@/components/common/ErrorState";
import { PageLoader } from "@/components/common/PageLoader";
import { useAuth } from "@/hooks/useAuth";
import { formatAdminNotificationTime, getAdminNotificationDestination } from "../../utils";

type FeedTab = "all" | "unread";

export default function AdminNotificationListPage() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const [tab, setTab] = useState<FeedTab>("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const query = useGetAdminNotificationsQuery({
    page,
    limit,
    ...(tab === "unread" ? { read: false } : {}),
  });
  const [markRead] = useMarkAdminNotificationReadMutation();
  const [markAllRead, markAllState] = useMarkAllAdminNotificationsReadMutation();
  const notifications = query.currentData?.data.notifications ?? [];
  const pagination = query.currentData?.pagination;
  const unreadCount = query.currentData?.data.unreadCount ?? 0;

  const openNotification = async (id: string) => {
    const notification = notifications.find((item) => item._id === id);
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
        await markRead(notification._id).unwrap();
      } catch (error) {
        toast.error(normalizeApiError(error).message);
      }
    }

    if (!destination) {
      toast.info("This notification has no linked dashboard record.");
      return;
    }
    if (!canOpen) {
      toast.error("You don't have access to this page.");
      return;
    }
    navigate(destination);
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllRead().unwrap();
      toast.success("All notifications marked as read.");
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-200/70">
            Admin workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white">Notifications</h1>
          <p className="mt-1 text-sm text-slate-400">
            Shared operational updates for administrators and agency workflows.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
            className="inline-flex items-center gap-2 rounded-xl border border-[#493274] px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-300/40 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${query.isFetching ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => void handleMarkAllRead()}
            disabled={unreadCount === 0 || markAllState.isLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-3 py-2.5 text-xs font-bold text-[#130538] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <CheckCheck className="h-4 w-4" />
            {markAllState.isLoading ? "Marking…" : "Mark all as read"}
          </button>
        </div>
      </header>

      <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#362168] px-4 py-3">
          <div className="flex gap-2" role="tablist" aria-label="Notification filter">
            {(["all", "unread"] as const).map((value) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={tab === value}
                onClick={() => {
                  setTab(value);
                  setPage(1);
                }}
                className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition ${
                  tab === value
                    ? "bg-cyan-300/10 text-cyan-100"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {value === "all" ? "All" : `Unread${unreadCount ? ` (${unreadCount})` : ""}`}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-slate-500">
            {pagination?.total.toLocaleString() ?? 0} total
          </span>
        </div>

        {query.isError && !query.currentData ? (
          <ErrorState
            title="Notifications unavailable"
            message={normalizeApiError(query.error).message}
            onRetry={() => void query.refetch()}
          />
        ) : query.isLoading && !query.currentData ? (
          <PageLoader message="Loading notifications…" />
        ) : notifications.length ? (
          <div className="divide-y divide-[#362168]/70">
            {notifications.map((notification) => {
              const isHost = notification.screen === "HOST";
              const Icon = isHost ? UserRound : Building2;
              return (
                <button
                  key={notification._id}
                  type="button"
                  onClick={() => void openNotification(notification._id)}
                  className={`flex w-full items-start gap-3 px-4 py-4 text-left transition hover:bg-[#2A1A50]/60 sm:px-5 ${
                    notification.read ? "" : "bg-cyan-300/[0.035]"
                  }`}
                >
                  <span
                    className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border ${
                      isHost
                        ? "border-sky-300/15 bg-sky-300/10 text-sky-200"
                        : "border-violet-300/15 bg-violet-300/10 text-violet-200"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-sm leading-relaxed ${
                        notification.read ? "font-medium text-slate-200" : "font-bold text-white"
                      }`}
                    >
                      {notification.text}
                    </span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                      <span className="rounded-full border border-white/10 px-2 py-0.5 uppercase tracking-wider">
                        {notification.type ?? notification.screen ?? "ADMIN"}
                      </span>
                      <time dateTime={notification.createdAt}>
                        {formatAdminNotificationTime(notification.createdAt)}
                      </time>
                    </span>
                  </span>
                  {notification.read ? (
                    <Check className="mt-1 h-4 w-4 shrink-0 text-slate-600" aria-label="Read" />
                  ) : (
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-cyan-300" aria-label="Unread" />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-slate-400">
              <Bell className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-sm font-bold text-white">
              {tab === "unread" ? "You're all caught up" : "No notifications yet"}
            </h2>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-400">
              {tab === "unread"
                ? "There are no unread operational updates."
                : "New host and agency activity will appear here."}
            </p>
          </div>
        )}

        {pagination && (
          <DataTablePagination
            meta={{
              page: pagination.page,
              limit: pagination.limit,
              total: pagination.total,
              totalPages: pagination.totalPage,
            }}
            onPageChange={setPage}
            onLimitChange={(value) => {
              setLimit(value);
              setPage(1);
            }}
            disabled={query.isFetching}
          />
        )}
      </section>
    </div>
  );
}
