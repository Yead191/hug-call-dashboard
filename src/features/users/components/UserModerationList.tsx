import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Ban, Clock3, LoaderCircle, RefreshCw, ShieldAlert } from "lucide-react";
import {
  useGetDashboardUserStatusCountsQuery,
  useGetDashboardUsersInfiniteQuery,
} from "@/api/usersApi";
import type { DashboardUserListFilters, DashboardUserStatus } from "@/api/usersApi";
import { getApiErrorMessage, getUserProfileImageUrl, formatUserDate } from "../utils";

const PAGE_SIZE = 20;

export function UserModerationList({ status }: { status: "banned" | "suspended" }) {
  const [generation, setGeneration] = useState(0);
  const filters = useMemo<DashboardUserListFilters>(
    () => ({
      status: status as DashboardUserStatus,
      sortBy: "createdAt",
      sortOrder: "desc",
      limit: PAGE_SIZE,
    }),
    [status]
  );
  const usersQuery = useGetDashboardUsersInfiniteQuery({ filters, generation });
  const countsQuery = useGetDashboardUserStatusCountsQuery({});
  const users = usersQuery.currentData?.pages.flatMap((page) => page.data) ?? [];
  const count = countsQuery.currentData?.data?.[status];
  const title = status === "banned" ? "Permanent Account Bans" : "Temporary Account Suspensions";
  const emptyLabel = status === "banned" ? "No permanently banned users" : "No active suspensions";
  const restart = () => setGeneration((current) => current + 1);
  const refresh = () => {
    void usersQuery.refetch();
    void countsQuery.refetch();
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-medium text-slate-500">
            Dashboard <span className="px-1 text-slate-700">/</span> User Management
          </p>
          <div className="flex items-center gap-2">
            {status === "banned" ? (
              <Ban className="h-5 w-5 text-rose-300" />
            ) : (
              <Clock3 className="h-5 w-5 text-amber-300" />
            )}
            <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            API-backed moderation records. Select an account to review its profile and moderation history.
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={usersQuery.isFetching || countsQuery.isFetching}
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-[#362168] bg-[#1F1142] px-3.5 text-xs font-semibold text-slate-300 transition-colors hover:border-[#6DF8FB]/40 hover:text-white disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${usersQuery.isFetching ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </header>

      <div className="flex items-center gap-3 rounded-xl border border-[#362168] bg-[#1F1142] px-4 py-3">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#130538] text-slate-300">
          <ShieldAlert className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            {status === "banned" ? "Permanent bans" : "Active suspensions"}
          </p>
          <p className="mt-0.5 text-lg font-bold tabular-nums text-white">
            {countsQuery.isFetching && count == null
              ? "—"
              : new Intl.NumberFormat("en-US").format(count ?? 0)}
          </p>
        </div>
      </div>

      {(usersQuery.isError || countsQuery.isError) && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
          <span>
            {usersQuery.isError
              ? `Could not load moderation records: ${getApiErrorMessage(usersQuery.error)}`
              : `Could not load the status count: ${getApiErrorMessage(countsQuery.error)}`}
          </span>
          <button type="button" onClick={restart} className="font-semibold underline underline-offset-2">
            Retry
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#362168] bg-[#130538]/70 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                <th className="px-5 py-4">User</th>
                <th className="px-4 py-4">Reason</th>
                <th className="px-4 py-4">{status === "banned" ? "Banned at" : "Suspended at"}</th>
                {status === "suspended" && <th className="px-4 py-4">Expires</th>}
                <th className="px-4 py-4">Officer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#362168]/70">
              {usersQuery.isFetching && !usersQuery.currentData ? (
                <tr>
                  <td colSpan={status === "suspended" ? 5 : 4} className="px-5 py-12 text-center text-slate-400">
                    <span className="inline-flex items-center gap-2">
                      <LoaderCircle className="h-4 w-4 animate-spin text-[#6DF8FB]" />
                      Loading moderation records…
                    </span>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={status === "suspended" ? 5 : 4} className="px-5 py-14 text-center">
                    <p className="text-sm font-semibold text-slate-200">{emptyLabel}</p>
                    <p className="mt-1 text-xs text-slate-500">There are no accounts in this list.</p>
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const imageUrl = getUserProfileImageUrl(user.profile);
                  return (
                    <tr key={user._id} className="transition-colors hover:bg-white/[0.025]">
                      <td className="px-5 py-3.5">
                        <Link to={`/users/${encodeURIComponent(user._id)}`} className="flex items-center gap-3 hover:text-[#6DF8FB]">
                          <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border border-[#493276] bg-[#2b1d50] text-xs font-bold text-slate-300">
                            {imageUrl ? <img src={imageUrl} alt="" className="h-full w-full object-cover" /> : user.name.slice(0, 1).toUpperCase()}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-white">{user.name}</span>
                            <span className="mt-0.5 block truncate text-[11px] text-slate-400">{user.email}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="max-w-[280px] px-4 py-3.5 text-slate-300">
                        <span className="line-clamp-2" title={user.banReason ?? undefined}>{user.banReason || "—"}</span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-400">
                        {formatUserDate(user.bannedAt, true)}
                      </td>
                      {status === "suspended" && (
                        <td className="whitespace-nowrap px-4 py-3.5 text-amber-200">
                          {formatUserDate(user.bannedUntil, true)}
                        </td>
                      )}
                      <td className="px-4 py-3.5">
                        <span className="block text-slate-200">{user.bannedBy?.name ?? "Unknown admin"}</span>
                        {user.bannedBy?.role && (
                          <span className="mt-0.5 block text-[10px] text-slate-500">{user.bannedBy.role}</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {usersQuery.hasNextPage && (
        <button
          type="button"
          onClick={() => void usersQuery.fetchNextPage()}
          disabled={usersQuery.isFetchingNextPage}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#362168] bg-[#1F1142] text-xs font-semibold text-slate-300 hover:border-[#6DF8FB]/40 hover:text-white disabled:opacity-60"
        >
          {usersQuery.isFetchingNextPage ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
          {usersQuery.isFetchingNextPage ? "Loading more…" : "Load more"}
        </button>
      )}
    </div>
  );
}
