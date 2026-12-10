import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { LoaderCircle, Package, RefreshCw, Search, X } from "lucide-react";
import { toast } from "sonner";
import { normalizeApiError } from "@/api/apiError";
import {
  useApproveBuyRequestMutation,
  useGetBuyRequestsQuery,
} from "@/api/buyRequestsApi";
import { useGetPaymentMethodsQuery } from "@/api/paymentMethodsApi";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { ROUTES } from "@/routes/routePaths";
import { useAuth } from "@/hooks/useAuth";
import {
  BuyRequest,
  BuyRequestTab,
  paymentStatusForTab,
} from "../../types/buyRequest.types";
import {
  BuyRequestReviewModal,
  BuyRequestStatsCards,
  BuyRequestTable,
  PaymentMethodsPanel,
} from "../../components";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const DEFAULT_PAGE_SIZE = 10;
const TABS: BuyRequestTab[] = ["PENDING", "APPROVED", "FAILED", "ALL"];

function isTab(value: string | null): value is BuyRequestTab {
  return TABS.includes(value as BuyRequestTab);
}

function positiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export const BuyRequestListPage: React.FC = () => {
  const { hasAdminPermission } = useAuth();
  const canManagePaymentMethods = hasAdminPermission("PAYMENT_METHODS");
  const [searchParams, setSearchParams] = useSearchParams();
  const [reviewing, setReviewing] = useState<BuyRequest | null>(null);
  const [searchDraft, setSearchDraft] = useState(searchParams.get("searchTerm") ?? "");
  const [userDraft, setUserDraft] = useState(searchParams.get("user") ?? "");
  const [methodDraft, setMethodDraft] = useState(searchParams.get("paymentMethod") ?? "");
  const requestedView = searchParams.get("view") === "methods" ? "methods" : "requests";
  const view = requestedView === "methods" && canManagePaymentMethods ? "methods" : "requests";
  const selectedTab = isTab(searchParams.get("tab"))
    ? (searchParams.get("tab") as BuyRequestTab)
    : "PENDING";
  const page = positiveInteger(searchParams.get("page"), 1);
  const requestedLimit = positiveInteger(searchParams.get("limit"), DEFAULT_PAGE_SIZE);
  const pageSize = PAGE_SIZE_OPTIONS.includes(requestedLimit)
    ? requestedLimit
    : DEFAULT_PAGE_SIZE;
  const searchTerm = searchParams.get("searchTerm")?.trim() ?? "";
  const userId = searchParams.get("user")?.trim() ?? "";
  const paymentMethodId = searchParams.get("paymentMethod")?.trim() ?? "";

  useEffect(() => {
    setSearchDraft(searchTerm);
    setUserDraft(userId);
    setMethodDraft(paymentMethodId);
  }, [paymentMethodId, searchTerm, userId]);

  const query = useGetBuyRequestsQuery(
    {
      paymentStatus: paymentStatusForTab(selectedTab),
      searchTerm: searchTerm || undefined,
      user: userId || undefined,
      paymentMethod: paymentMethodId || undefined,
      page,
      limit: pageSize,
    },
    { skip: view !== "requests" }
  );
  const methodsQuery = useGetPaymentMethodsQuery({ isActive: "all" });
  const [reviewPayment, reviewState] = useApproveBuyRequestMutation();
  const response = query.currentData;
  const requests = response?.data ?? [];
  const pagination = response?.pagination;

  const updateQuery = useCallback(
    (patch: {
      tab?: BuyRequestTab;
      page?: number;
      limit?: number;
      searchTerm?: string;
      user?: string;
      paymentMethod?: string;
      view?: "requests" | "methods";
    }) => {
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
        for (const key of ["searchTerm", "user", "paymentMethod"] as const) {
          if (patch[key] === undefined) continue;
          const value = patch[key]?.trim() ?? "";
          if (value) next.set(key, value);
          else next.delete(key);
          next.delete("page");
        }
        if (patch.view !== undefined) {
          if (patch.view === "requests") next.delete("view");
          else next.set("view", patch.view);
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

  const clearFilters = () => {
    setSearchDraft("");
    setUserDraft("");
    setMethodDraft("");
    updateQuery({ searchTerm: "", user: "", paymentMethod: "" });
  };
  const hasAppliedFilters = Boolean(searchTerm || userId || paymentMethodId);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-medium text-slate-500">
            Dashboard <span className="px-1 text-slate-700">/</span>{" "}
            <span className="text-slate-300">Finance</span>
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {view === "methods" ? "Payment methods" : "Buy requests"}
          </h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
            {view === "methods"
              ? "Manage the receiving numbers used for manual diamond payments."
              : "Match each transaction against your payment statement before crediting diamonds."}
          </p>
        </div>
        {view === "requests" && (
          <button
            type="button"
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
            className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-[#362168] bg-[#1F1142] px-3.5 text-xs font-semibold text-slate-300 transition-colors hover:border-[#6DF8FB]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${query.isFetching ? "animate-spin" : ""}`} />
            Refresh
          </button>
        )}
      </header>

      <nav
        aria-label="Diamond payment management"
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#362168] bg-[#1F1142] p-2"
      >
        {canManagePaymentMethods && <button
          type="button"
          aria-current={view === "requests" ? "page" : undefined}
          onClick={() => updateQuery({ view: "requests" })}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
            view === "requests"
              ? "bg-[#6DF8FB]/10 text-[#9dfbfc]"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Buy requests
        </button>}
        <button
          type="button"
          aria-current={view === "methods" ? "page" : undefined}
          onClick={() => updateQuery({ view: "methods" })}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
            view === "methods"
              ? "bg-[#6DF8FB]/10 text-[#9dfbfc]"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Payment methods
        </button>
        <Link
          to={ROUTES.DIAMOND_PACKAGES}
          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-400 transition-colors hover:text-white"
        >
          <Package className="h-3.5 w-3.5" />
          Packages
        </Link>
      </nav>

      {view === "methods" ? (
        <PaymentMethodsPanel />
      ) : (
        <>
          <BuyRequestStatsCards
            selectedTab={selectedTab}
            total={pagination?.total ?? 0}
            onSelectTab={(tab) => updateQuery({ tab })}
          />

          <form
            onSubmit={(event) => {
              event.preventDefault();
              updateQuery({
                searchTerm: searchDraft,
                user: userDraft,
                paymentMethod: methodDraft,
              });
            }}
            className="grid gap-3 rounded-2xl border border-[#362168] bg-[#1F1142] p-4 lg:grid-cols-[minmax(240px,1.4fr)_minmax(180px,1fr)_minmax(200px,1fr)_auto]"
          >
            <label className="min-w-0 space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-400">Search payment</span>
              <span className="relative block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  value={searchDraft}
                  onChange={(event) => setSearchDraft(event.target.value)}
                  placeholder="Paste TrxID, phone or buyer"
                  className="h-10 w-full rounded-xl border border-[#362168] bg-[#130538] pl-9 pr-3 text-xs text-white outline-none placeholder:text-slate-500 focus:border-[#6DF8FB]/60"
                />
              </span>
            </label>
            <label className="min-w-0 space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-400">Buyer user ID</span>
              <input
                value={userDraft}
                onChange={(event) => setUserDraft(event.target.value)}
                placeholder="Optional user ID"
                className="h-10 w-full rounded-xl border border-[#362168] bg-[#130538] px-3 text-xs text-white outline-none placeholder:text-slate-500 focus:border-[#6DF8FB]/60"
              />
            </label>
            <label className="min-w-0 space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-400">Payment method</span>
              <select
                value={methodDraft}
                onChange={(event) => setMethodDraft(event.target.value)}
                className="h-10 w-full rounded-xl border border-[#362168] bg-[#130538] px-3 text-xs text-white outline-none focus:border-[#6DF8FB]/60"
              >
                <option value="">All methods</option>
                {(methodsQuery.currentData ?? []).map((method) => (
                  <option key={method._id} value={method._id}>
                    {method.label} · {method.phoneNumber}
                    {!method.isActive ? " (inactive)" : ""}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#6DF8FB] px-4 text-xs font-bold text-[#130538] hover:bg-[#6DF8FB]/90"
              >
                <Search className="h-3.5 w-3.5" />
                Apply
              </button>
              {hasAppliedFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#362168] bg-[#130538] px-3 text-xs font-semibold text-slate-300 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>
          </form>

          {methodsQuery.isError && (
            <p role="status" className="text-[11px] text-amber-200">
              Payment methods could not be loaded for filtering:{" "}
              {normalizeApiError(methodsQuery.error).message}
            </p>
          )}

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
        </>
      )}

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
