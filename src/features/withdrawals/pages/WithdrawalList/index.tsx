import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LoaderCircle, RefreshCw, Search, X } from "lucide-react";
import { toast } from "sonner";
import { normalizeApiError } from "@/api/apiError";
import {
  AdminWithdrawalRequest,
  AdminWithdrawalStatus,
  useGetWithdrawalsQuery,
  useReviewWithdrawalMutation,
} from "@/api/withdrawalsApi";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import {
  WithdrawalReviewModal,
  WithdrawalStatsCards,
  WithdrawalTable,
} from "../../components";
import type { WithdrawalTab } from "../../components/WithdrawalStatsCards";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const DEFAULT_PAGE_SIZE = 20;
const TABS: WithdrawalTab[] = ["PENDING", "APPROVED", "REJECTED", "ALL"];

function isTab(value: string | null): value is WithdrawalTab {
  return TABS.includes(value as WithdrawalTab);
}

function positiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function statusForTab(tab: WithdrawalTab): AdminWithdrawalStatus | undefined {
  return tab === "ALL" ? undefined : tab.toLowerCase() as AdminWithdrawalStatus;
}

export const WithdrawalListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [userDraft, setUserDraft] = useState(searchParams.get("user") ?? "");
  const [reviewing, setReviewing] = useState<AdminWithdrawalRequest | null>(null);

  const selectedTab = isTab(searchParams.get("tab"))
    ? (searchParams.get("tab") as WithdrawalTab)
    : "PENDING";
  const page = positiveInteger(searchParams.get("page"), 1);
  const requestedLimit = positiveInteger(searchParams.get("limit"), DEFAULT_PAGE_SIZE);
  const limit = PAGE_SIZE_OPTIONS.includes(requestedLimit) ? requestedLimit : DEFAULT_PAGE_SIZE;
  const userId = searchParams.get("user")?.trim() ?? "";

  useEffect(() => {
    setUserDraft(userId);
  }, [userId]);

  const query = useGetWithdrawalsQuery({
    status: statusForTab(selectedTab),
    user: userId || undefined,
    page,
    limit,
  });
  const [reviewWithdrawal, reviewState] = useReviewWithdrawalMutation();
  const response = query.currentData;

  const updateQuery = useCallback(
    (patch: { tab?: WithdrawalTab; page?: number; limit?: number; user?: string }) => {
      setSearchParams((current) => {
        const next = new URLSearchParams(current);
        if (patch.tab !== undefined) {
          if (patch.tab === "PENDING") next.delete("tab");
          else next.set("tab", patch.tab);
          next.delete("page");
        }
        if (patch.page !== undefined) {
          if (patch.page <= 1) next.delete("page");
          else next.set("page", String(patch.page));
        }
        if (patch.limit !== undefined) {
          if (patch.limit === DEFAULT_PAGE_SIZE) next.delete("limit");
          else next.set("limit", String(patch.limit));
          next.delete("page");
        }
        if (patch.user !== undefined) {
          const value = patch.user.trim();
          if (value) next.set("user", value);
          else next.delete("user");
          next.delete("page");
        }
        return next;
      });
    },
    [setSearchParams]
  );

  const tableMeta = useMemo(
    () => ({
      page: response?.pagination.page ?? page,
      limit: response?.pagination.limit ?? limit,
      total: response?.pagination.total ?? 0,
      totalPages: response?.pagination.totalPage ?? 1,
    }),
    [limit, page, response]
  );

  const handleReview = async (
    request: AdminWithdrawalRequest,
    status: "approved" | "rejected",
    fields: { payoutTransactionId?: string; note?: string }
  ) => {
    try {
      await reviewWithdrawal({
        id: request._id,
        status,
        ...(fields.payoutTransactionId?.trim()
          ? { payoutTransactionId: fields.payoutTransactionId.trim() }
          : {}),
        ...(fields.note?.trim() ? { note: fields.note.trim() } : {}),
      }).unwrap();
      setReviewing(null);
      toast.success(
        status === "approved"
          ? "Withdrawal approved"
          : "Withdrawal rejected and coins returned"
      );
    } catch (error) {
      const normalized = normalizeApiError(error);
      toast.error(normalized.message);
      if (normalized.status === 409 || normalized.errorType === "WITHDRAWAL_ALREADY_REVIEWED") {
        setReviewing(null);
        void query.refetch();
      }
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-medium text-slate-500">
            Dashboard <span className="px-1 text-slate-700">/</span>{" "}
            <span className="text-slate-300">Finance</span>
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-white">Withdrawal requests</h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
            Review coin withdrawals. The requested amount is paid in full; rejected requests return coins.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void query.refetch()}
          disabled={query.isFetching}
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-[#362168] bg-[#1F1142] px-3.5 text-xs font-semibold text-slate-300 transition-colors hover:border-[#6DF8FB]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${query.isFetching ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </header>

      <WithdrawalStatsCards
        selectedTab={selectedTab}
        total={response?.pagination.total ?? 0}
        onSelectTab={(tab) => updateQuery({ tab })}
      />

      <section className="flex flex-col gap-3 rounded-2xl border border-[#362168] bg-[#1F1142] p-4 sm:flex-row sm:items-end">
        <label className="min-w-0 flex-1 space-y-1.5">
          <span className="text-[11px] font-semibold text-slate-400">Filter by user ID</span>
          <input
            value={userDraft}
            onChange={(event) => setUserDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") updateQuery({ user: userDraft });
            }}
            placeholder="Paste a user ID"
            className="h-10 w-full rounded-xl border border-[#362168] bg-[#130538] px-3.5 text-xs text-white outline-none placeholder:text-slate-500 focus:border-[#6DF8FB]/60"
          />
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => updateQuery({ user: userDraft })}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#6DF8FB] px-4 text-xs font-bold text-[#130538] hover:bg-[#6DF8FB]/90"
          >
            <Search className="h-3.5 w-3.5" />
            Apply
          </button>
          {userId && (
            <button
              type="button"
              onClick={() => {
                setUserDraft("");
                updateQuery({ user: "" });
              }}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#362168] bg-[#130538] px-3 text-xs font-semibold text-slate-300 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
      </section>

      {query.isError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
          <span>
            {response ? "Could not refresh withdrawal requests" : "Could not load withdrawal requests"}:{" "}
            {normalizeApiError(query.error).message}
          </span>
          <button type="button" onClick={() => void query.refetch()} className="font-semibold underline underline-offset-2">
            Retry
          </button>
        </div>
      )}

      {query.isLoading && !response ? (
        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-[#362168] bg-[#1F1142]">
          <span className="inline-flex items-center gap-2 text-xs text-slate-400">
            <LoaderCircle className="h-4 w-4 animate-spin text-[#6DF8FB]" />
            Loading withdrawal requests…
          </span>
        </div>
      ) : !query.isError || response ? (
        <>
          <WithdrawalTable requests={response?.data ?? []} onReview={setReviewing} />
          <DataTablePagination
            meta={tableMeta}
            onPageChange={(nextPage) => updateQuery({ page: nextPage })}
            onLimitChange={(nextLimit) => updateQuery({ limit: nextLimit })}
          />
        </>
      ) : null}

      <WithdrawalReviewModal
        request={reviewing}
        isSaving={reviewState.isLoading}
        onClose={() => {
          if (!reviewState.isLoading) setReviewing(null);
        }}
        onReview={(request, status, fields) => void handleReview(request, status, fields)}
      />
    </div>
  );
};

export default WithdrawalListPage;
