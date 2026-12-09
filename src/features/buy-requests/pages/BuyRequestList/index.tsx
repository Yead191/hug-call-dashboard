import React, { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LoaderCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { normalizeApiError } from "@/api/apiError";
import {
  useApproveBuyRequestMutation,
  useGetBuyRequestsQuery,
} from "@/api/buyRequestsApi";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import {
  BuyRequest,
  BuyRequestTab,
  paymentStatusForTab,
} from "../../types/buyRequest.types";
import {
  BuyRequestReviewModal,
  BuyRequestStatsCards,
  BuyRequestTable,
} from "../../components";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const DEFAULT_PAGE_SIZE = 20;
const TABS: BuyRequestTab[] = ["PENDING", "APPROVED", "REJECTED", "ALL"];

function isTab(value: string | null): value is BuyRequestTab {
  return TABS.includes(value as BuyRequestTab);
}

function positiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export const BuyRequestListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [reviewing, setReviewing] = useState<BuyRequest | null>(null);
  const selectedTab = isTab(searchParams.get("tab"))
    ? (searchParams.get("tab") as BuyRequestTab)
    : "PENDING";
  const page = positiveInteger(searchParams.get("page"), 1);
  const pageSizeValue = positiveInteger(searchParams.get("limit"), DEFAULT_PAGE_SIZE);
  const pageSize = PAGE_SIZE_OPTIONS.includes(pageSizeValue) ? pageSizeValue : DEFAULT_PAGE_SIZE;

  const query = useGetBuyRequestsQuery({
    paymentStatus: paymentStatusForTab(selectedTab),
    page,
    limit: pageSize,
  });
  const [reviewPayment, reviewState] = useApproveBuyRequestMutation();
  const response = query.currentData;
  const requests = response?.data ?? [];
  const pagination = response?.pagination;

  const updateQuery = useCallback(
    (patch: { tab?: BuyRequestTab; page?: number; limit?: number }) => {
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
        return next;
      });
    },
    [setSearchParams]
  );

  const tableMeta = useMemo(
    () => ({
      page: pagination?.page ?? page,
      limit: pagination?.limit ?? pageSize,
      total: pagination?.total ?? 0,
      totalPages: pagination?.totalPage ?? 1,
    }),
    [page, pageSize, pagination]
  );

  const handleReview = async (
    request: BuyRequest,
    status: "success" | "failed",
    note: string
  ) => {
    try {
      await reviewPayment({ id: request._id, status, note }).unwrap();
      setReviewing(null);
      toast.success(
        status === "success"
          ? "Payment approved and diamonds credited"
          : "Payment rejected"
      );
    } catch (error) {
      const normalized = normalizeApiError(error);
      toast.error(normalized.message);
      if (normalized.status === 409 || normalized.errorType === "PAYMENT_ALREADY_REVIEWED") {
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
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Diamond payment reviews
          </h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
            Verify the payment transaction before approving a diamond credit.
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

      <BuyRequestStatsCards
        selectedTab={selectedTab}
        total={pagination?.total ?? 0}
        onSelectTab={(tab) => updateQuery({ tab })}
      />

      {query.isError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
          <span>
            {response ? "Could not refresh payment requests" : "Could not load payment requests"}:{" "}
            {normalizeApiError(query.error).message}
          </span>
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      )}

      {query.isLoading && !response ? (
        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-[#362168] bg-[#1F1142]">
          <span className="inline-flex items-center gap-2 text-xs text-slate-400">
            <LoaderCircle className="h-4 w-4 animate-spin text-[#6DF8FB]" />
            Loading payment requests…
          </span>
        </div>
      ) : !query.isError || response ? (
        <>
          <BuyRequestTable requests={requests} onReview={setReviewing} />
          <DataTablePagination
            meta={tableMeta}
            onPageChange={(nextPage) => updateQuery({ page: nextPage })}
            onLimitChange={(limit) => updateQuery({ limit })}
          />
        </>
      ) : null}

      <BuyRequestReviewModal
        request={reviewing}
        isSaving={reviewState.isLoading}
        onClose={() => {
          if (!reviewState.isLoading) setReviewing(null);
        }}
        onReview={(request, status, note) => void handleReview(request, status, note)}
      />
    </div>
  );
};

export default BuyRequestListPage;
