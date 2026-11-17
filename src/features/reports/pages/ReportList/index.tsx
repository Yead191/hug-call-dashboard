import React, { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { getReports, reviewReport } from "../../mock/mockReports";
import {
  ReportDecision,
  ReportFilterState,
  ReportRole,
  ReportTab,
  ROLE_LABEL,
  SafetyReport,
  isActionStatus,
  restrictionLabel,
} from "../../types/report.types";
import {
  ReportFilterBar,
  ReportReviewModal,
  ReportStatsCards,
  ReportTable,
} from "../../components";

const TABS: ReportTab[] = ["ALL", "OPEN", "ACTION", "DISMISSED"];
const ROLES: Array<ReportRole | "ALL"> = ["ALL", "USER", "HOST", "AGENCY"];

function isTab(value: string | null): value is ReportTab {
  return TABS.includes(value as ReportTab);
}

function isRole(value: string | null): value is ReportRole | "ALL" {
  return ROLES.includes(value as ReportRole | "ALL");
}

function decisionToast(report: SafetyReport): string {
  const who = `${report.targetName} (${ROLE_LABEL[report.targetRole]})`;
  const length = restrictionLabel(report.restrictionDays, report.status);
  if (report.status === "suspended") return `${who} suspended for ${length}.`;
  if (report.status === "banned") {
    return length === "Permanent" ? `${who} banned permanently.` : `${who} banned for ${length}.`;
  }
  if (report.status === "warned") return `${who} warned.`;
  return `${report.reference} dismissed.`;
}

export const ReportListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [reports, setReports] = useState<SafetyReport[]>(() => getReports());
  const [reviewing, setReviewing] = useState<SafetyReport | null>(null);

  const filters: ReportFilterState = useMemo(() => {
    const pageSize = Number(searchParams.get("pageSize")) || 10;
    return {
      search: searchParams.get("search") || "",
      tab: isTab(searchParams.get("tab")) ? (searchParams.get("tab") as ReportTab) : "OPEN",
      targetRole: isRole(searchParams.get("role"))
        ? (searchParams.get("role") as ReportRole | "ALL")
        : "ALL",
      page: Number(searchParams.get("page")) || 1,
      pageSize: [10, 20, 50, 100].includes(pageSize) ? pageSize : 10,
    };
  }, [searchParams]);

  const updateFilters = useCallback(
    (patch: Partial<ReportFilterState>) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(patch).forEach(([key, value]) => {
          const param = key === "targetRole" ? "role" : key;
          if (
            value === undefined ||
            value === "" ||
            (key === "tab" && value === "OPEN") ||
            (key === "targetRole" && value === "ALL") ||
            (key === "page" && Number(value) <= 1) ||
            (key === "pageSize" && Number(value) === 10)
          ) {
            next.delete(param);
          } else {
            next.set(param, String(value));
          }
        });
        return next;
      });
    },
    [setSearchParams]
  );

  const tabCounts = useMemo(
    () => ({
      ALL: reports.length,
      OPEN: reports.filter((report) => report.status === "open").length,
      ACTION: reports.filter((report) => isActionStatus(report.status)).length,
      DISMISSED: reports.filter((report) => report.status === "dismissed").length,
    }),
    [reports]
  );

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return reports
      .filter((report) => {
        if (filters.tab === "OPEN" && report.status !== "open") return false;
        if (filters.tab === "ACTION" && !isActionStatus(report.status)) return false;
        if (filters.tab === "DISMISSED" && report.status !== "dismissed") return false;
        if (filters.targetRole !== "ALL" && report.targetRole !== filters.targetRole) return false;
        if (!query) return true;
        return (
          report.reporterName.toLowerCase().includes(query) ||
          report.reporterCode.toLowerCase().includes(query) ||
          report.targetName.toLowerCase().includes(query) ||
          report.targetCode.toLowerCase().includes(query) ||
          report.reference.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime());
  }, [reports, filters]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / filters.pageSize));
  const currentPage = Math.min(filters.page, pageCount);
  const pageItems = filtered.slice(
    (currentPage - 1) * filters.pageSize,
    currentPage * filters.pageSize
  );

  const handleDecide = (report: SafetyReport, decision: ReportDecision) => {
    const updated = reviewReport(report.id, decision);
    setReports(getReports());
    setReviewing(null);
    toast.success(decisionToast(updated));
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Reports</h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Users, hosts, and agencies can report each other. Review the case, then warn, suspend, or ban.
        </p>
      </div>

      <ReportStatsCards
        reports={reports}
        selectedTab={filters.tab}
        onSelectTab={(tab) => updateFilters({ tab, page: 1 })}
      />

      <ReportFilterBar
        filters={filters}
        onChange={updateFilters}
        onReset={() =>
          updateFilters({ search: "", tab: "OPEN", targetRole: "ALL", page: 1, pageSize: 10 })
        }
        tabCounts={tabCounts}
        totalResults={filtered.length}
      />

      <ReportTable reports={pageItems} onReview={setReviewing} />

      <DataTablePagination
        meta={{
          page: currentPage,
          limit: filters.pageSize,
          total: filtered.length,
          totalPages: pageCount,
        }}
        onPageChange={(page) => updateFilters({ page })}
        onLimitChange={(pageSize) => updateFilters({ pageSize, page: 1 })}
      />

      <ReportReviewModal
        report={reviewing}
        onClose={() => setReviewing(null)}
        onDecide={handleDecide}
      />
    </div>
  );
};

export default ReportListPage;
