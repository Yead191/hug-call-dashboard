import React, { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import {
  useDismissReportMutation,
  useGetReportQuery,
  useGetReportsQuery,
  useGetReportsStatsQuery,
  useResolveReportMutation,
} from "@/api/reportsApi";
import {
  ReportReason,
  ReportStatus,
  ReportTab,
  ReportTargetType,
  ReportsFilterState,
  ReportsQuery,
  ResolveReportBody,
  DismissReportBody,
} from "../../types/report.types";
import {
  ReportFilterBar,
  ReportReviewModal,
  ReportStatsCards,
  ReportTable,
} from "../../components";

const STATUSES: ReportTab[] = ["ALL", "PENDING", "RESOLVED", "DISMISSED"];
const TARGET_TYPES: ReportTargetType[] = ["USER", "LIVE", "LIVE_COMMENT", "MESSAGE"];
const REASONS: ReportReason[] = [
  "ABUSE",
  "HARASSMENT",
  "NUDITY",
  "SPAM",
  "SCAM",
  "HATE_SPEECH",
  "VIOLENCE",
  "UNDERAGE",
  "OTHER",
];
const PAGE_LIMITS = [10, 20, 50, 100];

function isStatus(value: string | null): value is ReportTab {
  return STATUSES.includes(value as ReportTab);
}
function isTargetType(value: string | null): value is ReportTargetType {
  return TARGET_TYPES.includes(value as ReportTargetType);
}
function isReason(value: string | null): value is ReportReason {
  return REASONS.includes(value as ReportReason);
}

function getErrorDetails(error: unknown): { message: string; status?: number; code?: string } {
  if (!error || typeof error !== "object") return { message: "An unexpected error occurred." };
  const apiError = error as {
    status?: number | string;
    error?: string;
    data?: { message?: string; errorType?: string; code?: string };
  };
  const status = typeof apiError.status === "number" ? apiError.status : undefined;
  return {
    message:
      apiError.data?.message ||
      apiError.error ||
      (status ? `Request failed (${status}).` : "An unexpected error occurred."),
    status,
    code: apiError.data?.errorType ?? apiError.data?.code,
  };
}

export const ReportListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState("");

  const filters = useMemo<ReportsFilterState>(() => {
    const rawLimit = Number(searchParams.get("limit")) || 20;
    return {
      searchTerm: searchParams.get("searchTerm") || "",
      tab: isStatus(searchParams.get("status"))
        ? (searchParams.get("status") as ReportTab)
        : "PENDING",
      targetType: isTargetType(searchParams.get("targetType"))
        ? (searchParams.get("targetType") as ReportTargetType)
        : "",
      reason: isReason(searchParams.get("reason"))
        ? (searchParams.get("reason") as ReportReason)
        : "",
      page: Math.max(1, Number(searchParams.get("page")) || 1),
      limit: PAGE_LIMITS.includes(rawLimit) ? rawLimit : 20,
    };
  }, [searchParams]);

  const updateFilters = useCallback(
    (patch: Partial<ReportsFilterState>) => {
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        Object.entries(patch).forEach(([key, value]) => {
          const param = key === "tab" ? "status" : key;
          const omitDefault =
            (key === "tab" && value === "PENDING") ||
            (key === "page" && Number(value) <= 1) ||
            (key === "limit" && Number(value) === 20);
          if (value === undefined || value === "" || omitDefault) next.delete(param);
          else next.set(param, String(value));
        });
        return next;
      });
    },
    [setSearchParams]
  );

  const query = useMemo<ReportsQuery>(
    () => ({
      status: filters.tab,
      targetType: filters.targetType || undefined,
      reason: filters.reason || undefined,
      searchTerm: filters.searchTerm.trim() || undefined,
      reportedUserId: searchParams.get("reportedUserId") || undefined,
      reporterId: searchParams.get("reporterId") || undefined,
      liveId: searchParams.get("liveId") || undefined,
      from: searchParams.get("from") || undefined,
      to: searchParams.get("to") || undefined,
      page: filters.page,
      limit: filters.limit,
    }),
    [filters, searchParams]
  );

  const statsQuery = useGetReportsStatsQuery();
  const reportsQuery = useGetReportsQuery(query);
  const detailQuery = useGetReportQuery(selectedReportId ?? "", { skip: !selectedReportId });
  const [resolveReport, resolveState] = useResolveReportMutation();
  const [dismissReport, dismissState] = useDismissReportMutation();

  const response = reportsQuery.currentData;
  const reports = response?.data ?? [];
  const pagination = response?.pagination;
  const isSaving = resolveState.isLoading || dismissState.isLoading;
  const details = detailQuery.currentData?.data ?? null;

  const openReport = (report: { reportId: string }) => {
    setMutationError("");
    setSelectedReportId(report.reportId);
  };

  const refreshAfterStaleConflict = async () => {
    setMutationError(
      "Another admin already handled this report. The latest status has been refreshed."
    );
    await Promise.all([reportsQuery.refetch(), statsQuery.refetch(), detailQuery.refetch()]);
  };

  const submitResolve = async (body: ResolveReportBody) => {
    if (!selectedReportId) return;
    setMutationError("");
    try {
      const result = await resolveReport({ id: selectedReportId, body }).unwrap();
      const data = result.data;
      const relatedClosed = data?.relatedClosed ?? 0;
      setSelectedReportId(null);
      toast.success(
        `${data?.action ?? body.action} action applied${relatedClosed ? ` to ${relatedClosed} related report(s)` : ""}.`
      );
    } catch (error) {
      const details = getErrorDetails(error);
      if (details.status === 409 && (details.code === "REPORT_ALREADY_CLOSED" || !details.code)) {
        await refreshAfterStaleConflict();
      } else {
        setMutationError(details.message);
      }
    }
  };

  const submitDismiss = async (body: DismissReportBody) => {
    if (!selectedReportId) return;
    setMutationError("");
    try {
      const result = await dismissReport({ id: selectedReportId, body }).unwrap();
      const relatedClosed = result.data.relatedClosed ?? 0;
      setSelectedReportId(null);
      toast.success(
        `Report dismissed${relatedClosed ? ` with ${relatedClosed} related report(s)` : ""}.`
      );
    } catch (error) {
      const details = getErrorDetails(error);
      if (details.status === 409 && (details.code === "REPORT_ALREADY_CLOSED" || !details.code)) {
        await refreshAfterStaleConflict();
      } else {
        setMutationError(details.message);
      }
    }
  };

  const resetFilters = () =>
    updateFilters({
      searchTerm: "",
      tab: "PENDING",
      targetType: "",
      reason: "",
      page: 1,
      limit: 20,
    });

  const listError = reportsQuery.error ? getErrorDetails(reportsQuery.error).message : "";
  const statsError = statsQuery.error ? getErrorDetails(statsQuery.error).message : "";
  const counts = statsQuery.currentData?.data.byStatus as Record<ReportStatus, number> | undefined;

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-medium text-slate-500">
            Dashboard <span className="px-1 text-slate-700">/</span>{" "}
            <span className="text-slate-300">Reports</span>
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-white">Reports Management</h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
            Review evidence and take the appropriate moderation action for reported users and
            content.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            void reportsQuery.refetch();
            void statsQuery.refetch();
          }}
          disabled={reportsQuery.isFetching || statsQuery.isFetching}
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-[#362168] bg-[#1F1142] px-3.5 text-xs font-semibold text-slate-300 hover:border-[#6DF8FB]/40 hover:text-white disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${reportsQuery.isFetching || statsQuery.isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </header>

      <ReportStatsCards
        stats={statsQuery.currentData?.data}
        isLoading={statsQuery.isFetching && !statsQuery.currentData}
        selectedTab={filters.tab}
        onSelectTab={(tab) => updateFilters({ tab, page: 1 })}
      />

      {statsError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
          <span>Report statistics could not be loaded: {statsError}</span>
          <button
            type="button"
            onClick={() => void statsQuery.refetch()}
            className="font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      )}
      {reportsQuery.isError && response && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
          <span>Could not refresh reports: {listError}</span>
          <button
            type="button"
            onClick={() => void reportsQuery.refetch()}
            className="font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      )}

      <ReportFilterBar
        key={filters.searchTerm}
        filters={filters}
        onChange={updateFilters}
        onReset={resetFilters}
        counts={counts}
        totalResults={pagination?.total ?? 0}
      />

      {reportsQuery.isError && !response ? (
        <div className="rounded-2xl border border-rose-400/20 bg-[#1F1142] px-5 py-10 text-center">
          <p className="text-sm font-semibold text-rose-200">Unable to load reports</p>
          <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-slate-400">
            {listError}
          </p>
          <button
            type="button"
            onClick={() => void reportsQuery.refetch()}
            className="mt-4 rounded-lg border border-[#362168] bg-[#130538] px-4 py-2 text-xs font-semibold text-white hover:border-[#6DF8FB]/40"
          >
            Retry
          </button>
        </div>
      ) : (
        <ReportTable
          reports={reports}
          isLoading={reportsQuery.isFetching && !response}
          onReview={openReport}
        />
      )}

      {pagination && !reportsQuery.isError && (
        <DataTablePagination
          meta={{
            page: pagination.page,
            limit: pagination.limit,
            total: pagination.total,
            totalPages: pagination.totalPage,
          }}
          onPageChange={(page) => updateFilters({ page })}
          onLimitChange={(limit) => updateFilters({ limit, page: 1 })}
        />
      )}

      <ReportReviewModal
        key={selectedReportId ?? "closed"}
        report={details}
        isLoading={detailQuery.isFetching && !details}
        loadError={
          detailQuery.isError && !details ? getErrorDetails(detailQuery.error).message : undefined
        }
        mutationError={mutationError}
        isSaving={isSaving}
        onClose={() => setSelectedReportId(null)}
        onRetry={() => void detailQuery.refetch()}
        onResolve={(body) => void submitResolve(body)}
        onDismiss={(body) => void submitDismiss(body)}
      />
    </div>
  );
};

export default ReportListPage;
