import { useMemo, useState } from "react";
import { LoaderCircle, RefreshCw, UsersRound } from "lucide-react";
import {
  useGetDashboardUserStatusCountsQuery,
  useGetDashboardUsersInfiniteQuery,
} from "@/api/usersApi";
import type {
  DashboardUserGender,
  DashboardUserListFilters,
  DashboardUserRole,
  DashboardUserSortBy,
  DashboardUserStatus,
} from "@/api/usersApi";
import { useDebounce } from "@/hooks/useDebounce";
import { getApiErrorMessage } from "../../utils";
import { UserFilterBar, UserStatsCards, UserTable } from "../../components";

const PAGE_SIZE = 20;

export const UserListPage = () => {
  const [status, setStatus] = useState<DashboardUserStatus>("all");
  const [searchDraft, setSearchDraft] = useState("");
  const [role, setRole] = useState<DashboardUserRole | "">("");
  const [gender, setGender] = useState<DashboardUserGender | "">("");
  const [sortBy, setSortBy] = useState<DashboardUserSortBy>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [listGeneration, setListGeneration] = useState(0);

  const searchTerm = useDebounce(searchDraft, 400).trim().slice(0, 100);
  const filters = useMemo<DashboardUserListFilters>(
    () => ({
      status,
      searchTerm: searchTerm || undefined,
      role: role || undefined,
      gender: gender || undefined,
      sortBy,
      sortOrder,
      limit: PAGE_SIZE,
    }),
    [gender, role, searchTerm, sortBy, sortOrder, status]
  );

  const usersQuery = useGetDashboardUsersInfiniteQuery({
    filters,
    generation: listGeneration,
  });
  const countsQuery = useGetDashboardUserStatusCountsQuery({
    searchTerm: searchTerm || undefined,
    role: role || undefined,
    gender: gender || undefined,
  });

  const users = usersQuery.currentData?.pages.flatMap((page) => page.data) ?? [];
  const counts = countsQuery.currentData?.data;
  const isListLoading = usersQuery.isFetching && !usersQuery.currentData;
  const listError = usersQuery.isError ? getApiErrorMessage(usersQuery.error) : undefined;
  const countsError = countsQuery.isError ? getApiErrorMessage(countsQuery.error) : undefined;
  const searchPending = searchDraft.trim().slice(0, 100) !== searchTerm;

  const clearFilters = () => {
    setStatus("all");
    setSearchDraft("");
    setRole("");
    setGender("");
    setSortBy("createdAt");
    setSortOrder("desc");
  };

  const refresh = () => {
    void usersQuery.refetch();
    void countsQuery.refetch();
  };

  const restartList = () => setListGeneration((generation) => generation + 1);

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-medium text-slate-500">
            Dashboard <span className="px-1 text-slate-700">/</span>{" "}
            <span className="text-slate-300">Users</span>
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-white">User Management</h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
            Search user accounts, review account status and explore profile activity.
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={usersQuery.isFetching || countsQuery.isFetching}
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-[#362168] bg-[#1F1142] px-3.5 text-xs font-semibold text-slate-300 transition-colors hover:border-[#6DF8FB]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${usersQuery.isFetching || countsQuery.isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </header>

      <UserStatsCards
        counts={counts}
        isLoading={countsQuery.isFetching && !counts}
        selectedStatus={status}
        onSelectStatus={setStatus}
      />

      <UserFilterBar
        status={status}
        counts={counts}
        searchDraft={searchDraft}
        role={role}
        gender={gender}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onStatusChange={setStatus}
        onSearchChange={setSearchDraft}
        onRoleChange={setRole}
        onGenderChange={setGender}
        onSortByChange={setSortBy}
        onSortOrderChange={setSortOrder}
        onClearFilters={clearFilters}
      />

      {countsError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
          <span>Status totals could not be loaded: {countsError}</span>
          <button
            type="button"
            onClick={() => void countsQuery.refetch()}
            className="font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      )}

      {usersQuery.isError && usersQuery.currentData && !usersQuery.isFetchNextPageError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
          <span>Could not refresh user results: {listError}</span>
          <button
            type="button"
            onClick={() => void usersQuery.refetch()}
            className="font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      )}

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UsersRound className="h-4 w-4 text-[#6DF8FB]" />
            <h2 className="text-sm font-semibold text-white">Users</h2>
            {!isListLoading && usersQuery.currentData && (
              <span className="rounded-full border border-[#362168] bg-[#130538] px-2 py-0.5 text-[10px] text-slate-400">
                {new Intl.NumberFormat("en-US").format(users.length)} loaded
              </span>
            )}
          </div>
          {searchPending && (
            <span className="text-[11px] text-slate-500">Applying search…</span>
          )}
        </div>

        {usersQuery.isError && !usersQuery.currentData ? (
          <div className="rounded-2xl border border-rose-400/20 bg-[#1F1142] px-5 py-10 text-center">
            <p className="text-sm font-semibold text-rose-200">Unable to load users</p>
            <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-slate-400">
              {listError}
            </p>
            <button
              type="button"
              onClick={restartList}
              className="mt-4 rounded-lg border border-[#362168] bg-[#130538] px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-[#6DF8FB]/40"
            >
              Retry from the beginning
            </button>
          </div>
        ) : (
          <UserTable users={users} isLoading={isListLoading} />
        )}

        {usersQuery.isFetchNextPageError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
            <span>
              Could not load the next page: {listError}. Restarting will request a fresh cursor.
            </span>
            <button
              type="button"
              onClick={restartList}
              className="font-semibold underline underline-offset-2"
            >
              Restart list
            </button>
          </div>
        )}

        {usersQuery.hasNextPage && !usersQuery.isFetchNextPageError && (
          <button
            type="button"
            onClick={() => void usersQuery.fetchNextPage()}
            disabled={usersQuery.isFetchingNextPage}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#362168] bg-[#1F1142] text-xs font-semibold text-slate-300 transition-colors hover:border-[#6DF8FB]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {usersQuery.isFetchingNextPage ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Loading more users…
              </>
            ) : (
              "Load more users"
            )}
          </button>
        )}
      </section>
    </div>
  );
};

export default UserListPage;
