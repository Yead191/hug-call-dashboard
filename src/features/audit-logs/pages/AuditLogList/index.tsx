import React, { useState, useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useGetAuditLogsQuery } from "@/api";
import type { AuditLogRecord } from "@/api/auditLogsApi";
import { normalizeApiError } from "@/api/apiError";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/common/DataTable";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { SearchInput } from "@/components/common/SearchInput";
import { formatDateTime } from "@/lib/date";
import { useAuth } from "@/hooks/useAuth";

function displayText(value?: string | null): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : "—";
}

export const AuditLogListPage: React.FC = () => {
  const { hasRole } = useAuth();
  const canViewAuditLogs = hasRole(["SUPER_ADMIN", "ADMIN"]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");

  const query = useGetAuditLogsQuery(
    {
      page,
      limit,
      searchTerm: search.trim() || undefined,
    },
    { skip: !canViewAuditLogs }
  );
  const response = query.currentData;
  const logs = response?.data ?? [];

  const columns = useMemo<ColumnDef<AuditLogRecord>[]>(
    () => [
      {
        id: "timestamp",
        header: "Recorded At",
        cell: ({ row }) => (
          <div className="font-mono text-xs text-slate-300">
            {formatDateTime(row.original.createdAt)}
          </div>
        ),
      },
      {
        id: "actor",
        header: "Operator",
        cell: ({ row }) => {
          const log = row.original;
          return (
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-white">
                {displayText(log.actorName)}
              </span>
              <div className="text-[10px] font-mono text-[#A78BFA]">
                {displayText(log.actorRole)}
              </div>
            </div>
          );
        },
      },
      {
        id: "action",
        header: "Action Executed",
        cell: ({ row }) => (
          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#2A1A50] text-[#6DF8FB] border border-[#362168]">
            {displayText(row.original.actionType)}
          </span>
        ),
      },
      {
        id: "summary",
        header: "Audit Summary",
        cell: ({ row }) => (
          <span className="text-xs text-slate-300">
            {displayText(row.original.message)}
          </span>
        ),
      },
      {
        id: "ipAddress",
        header: "Client IP",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-slate-500">
            {displayText(row.original.ip)}
          </span>
        ),
      },
    ],
    []
  );

  const tableMeta = response?.pagination
    ? {
        page: response.pagination.page,
        limit: response.pagination.limit,
        total: response.pagination.total,
        totalPages: Math.max(1, response.pagination.totalPage),
      }
    : undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security Audit Ledger"
        description="Immutable system-wide ledger of administrative interventions, financial approvals, and security updates."
      />

      <div className="p-4 rounded-xl bg-[#1F1142] border border-[#362168] flex items-center justify-between">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search by action, operator, summary..."
        />
      </div>

      {query.isError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
          <span>
            {response ? "Could not refresh audit logs" : "Could not load audit logs"}:{" "}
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

      {(!query.isError || response) && (
        <div className="space-y-0">
          <DataTable
            columns={columns}
            data={logs}
            isLoading={query.isLoading || (query.isFetching && !response)}
            emptyTitle="No audit log entries recorded"
          />

          <DataTablePagination
            meta={tableMeta}
            onPageChange={setPage}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit);
              setPage(1);
            }}
            disabled={query.isFetching}
          />
        </div>
      )}
    </div>
  );
};

export default AuditLogListPage;
