import React, { useState, useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { CheckCircle, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useGetReportsQuery, useResolveReportMutation } from "../../api/reportsApi";
import { ReportEntity } from "@/mocks/data/mockEntities";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/common/DataTable";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { SearchInput } from "@/components/common/SearchInput";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { PermissionGate } from "@/components/common/PermissionGate";
import { formatDateTime } from "@/lib/date";
import { cn } from "@/lib/utils";

export const ReportListPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedReport, setSelectedReport] = useState<ReportEntity | null>(null);
  const [isResolveOpen, setIsResolveOpen] = useState(false);

  const { data: response, isLoading } = useGetReportsQuery({
    page,
    limit,
    search,
    status: statusFilter,
  });

  const [resolveReport, { isLoading: isResolving }] = useResolveReportMutation();

  const handleResolve = async () => {
    if (!selectedReport) return;
    try {
      await resolveReport({
        id: selectedReport.id,
        actionTaken: "Reviewed by moderator and resolved according to policy",
      }).unwrap();
      toast.success(`Report ${selectedReport.reference} has been resolved.`);
      setIsResolveOpen(false);
    } catch {
      toast.error("Failed to update report status.");
    }
  };

  const columns = useMemo<ColumnDef<ReportEntity>[]>(
    () => [
      {
        id: "reference",
        header: "Incident Case",
        cell: ({ row }) => {
          const r = row.original;
          return (
            <div className="space-y-0.5">
              <span className="font-mono text-xs font-bold text-white">
                {r.reference}
              </span>
              <div className="text-[11px] text-slate-400">
                {formatDateTime(r.reportedAt)}
              </div>
            </div>
          );
        },
      },
      {
        id: "parties",
        header: "Reporter & Target",
        cell: ({ row }) => {
          const r = row.original;
          return (
            <div className="space-y-0.5 text-xs">
              <div className="text-slate-300">
                <span className="text-slate-400">By:</span> {r.reporterName}
              </div>
              <div className="font-semibold text-rose-300">
                <span className="text-slate-400">Target:</span> {r.targetName}{" "}
                <span className="text-[10px] px-1 rounded bg-[#2A1A50] text-[#6DF8FB]">
                  {r.targetType}
                </span>
              </div>
            </div>
          );
        },
      },
      {
        id: "reason",
        header: "Reason & Notes",
        cell: ({ row }) => {
          const r = row.original;
          return (
            <div className="space-y-0.5 max-w-sm">
              <span className="text-xs font-bold text-white">
                {r.reason.replace("_", " ")}
              </span>
              {r.notes && (
                <p className="text-xs text-slate-400 truncate" title={r.notes}>
                  {r.notes}
                </p>
              )}
            </div>
          );
        },
      },
      {
        id: "severity",
        header: "Severity",
        cell: ({ row }) => {
          const s = row.original.severity;
          return (
            <span
              className={cn(
                "px-2 py-0.5 text-[10px] font-bold rounded-full border",
                s === "CRITICAL" && "bg-rose-500/20 text-rose-400 border-rose-500/40",
                s === "HIGH" && "bg-amber-500/20 text-amber-400 border-amber-500/40",
                s === "MEDIUM" && "bg-purple-500/20 text-purple-300 border-purple-500/40",
                s === "LOW" && "bg-slate-500/20 text-slate-400 border-slate-500/40"
              )}
            >
              {s}
            </span>
          );
        },
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: "actions",
        header: "Action",
        cell: ({ row }) => {
          const r = row.original;
          if (r.status === "RESOLVED") {
            return <span className="text-xs text-slate-500">Case Closed</span>;
          }

          return (
            <PermissionGate permission="reports:resolve">
              <button
                type="button"
                onClick={() => {
                  setSelectedReport(r);
                  setIsResolveOpen(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2A1A50] hover:bg-[#362168] text-[#6DF8FB] border border-[#362168] text-xs font-semibold transition-colors cursor-pointer"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                Resolve Case
              </button>
            </PermissionGate>
          );
        },
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Moderation & Incident Reports"
        description="Investigate community flags, review safety violations, and execute resolution decisions."
      />

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl bg-[#1F1142] border border-[#362168]">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search by report ID, reporter, target..."
        />

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="w-full sm:w-auto px-3 py-2 text-xs rounded-lg bg-[#130538] border border-[#362168] text-white focus:outline-none focus:border-[#6DF8FB] cursor-pointer"
        >
          <option value="ALL">All Report Statuses</option>
          <option value="OPEN">Open Incidents</option>
          <option value="INVESTIGATING">Under Investigation</option>
          <option value="RESOLVED">Resolved Cases</option>
        </select>
      </div>

      <div className="space-y-0">
        <DataTable
          columns={columns}
          data={response?.data || []}
          isLoading={isLoading}
          emptyTitle="No incident reports logged"
          emptyDescription="Platform moderation queue is clear."
        />

        <DataTablePagination
          meta={response?.meta}
          onPageChange={setPage}
          onLimitChange={(l) => {
            setLimit(l);
            setPage(1);
          }}
          disabled={isLoading}
        />
      </div>

      <ConfirmDialog
        isOpen={isResolveOpen}
        onClose={() => setIsResolveOpen(false)}
        onConfirm={handleResolve}
        title={`Resolve Case: ${selectedReport?.reference}?`}
        description={`Confirm moderation resolution for incident against ${selectedReport?.targetName} (${selectedReport?.reason}). This will update the report status to RESOLVED.`}
        confirmLabel="Mark as Resolved"
        isLoading={isResolving}
        icon={ShieldCheck}
      />
    </div>
  );
};

export default ReportListPage;
