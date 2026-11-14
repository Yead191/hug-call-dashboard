import React, { useState, useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useGetAuditLogsQuery } from "../../api/auditLogsApi";
import { AuditLogEntity } from "@/mocks/data/mockEntities";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/common/DataTable";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { SearchInput } from "@/components/common/SearchInput";
import { formatDateTime } from "@/lib/date";

export const AuditLogListPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");

  const { data: response, isLoading } = useGetAuditLogsQuery({
    page,
    limit,
    search,
  });

  const columns = useMemo<ColumnDef<AuditLogEntity>[]>(
    () => [
      {
        id: "timestamp",
        header: "Recorded At",
        cell: ({ row }) => (
          <div className="font-mono text-xs text-slate-300">
            {formatDateTime(row.original.timestamp)}
          </div>
        ),
      },
      {
        id: "actor",
        header: "Operator",
        cell: ({ row }) => {
          const a = row.original;
          return (
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-white">
                {a.actorName}
              </span>
              <div className="text-[10px] font-mono text-[#A78BFA]">
                {a.actorRole}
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
            {row.original.action}
          </span>
        ),
      },
      {
        id: "summary",
        header: "Audit Summary",
        cell: ({ row }) => (
          <span className="text-xs text-slate-300">
            {row.original.summary}
          </span>
        ),
      },
      {
        id: "ipAddress",
        header: "Client IP",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-slate-500">
            {row.original.ipAddress || "—"}
          </span>
        ),
      },
    ],
    []
  );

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

      <div className="space-y-0">
        <DataTable
          columns={columns}
          data={response?.data || []}
          isLoading={isLoading}
          emptyTitle="No audit log entries recorded"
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
    </div>
  );
};

export default AuditLogListPage;
