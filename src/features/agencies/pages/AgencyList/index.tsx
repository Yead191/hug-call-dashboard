import React, { useState, useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Building2, Users } from "lucide-react";
import { useGetAgenciesQuery } from "../../api/agenciesApi";
import { AgencyEntity } from "@/mocks/data/mockEntities";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/common/DataTable";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { SearchInput } from "@/components/common/SearchInput";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatMinorCurrency, formatDiamonds } from "@/lib/formatters";
import { formatDate } from "@/lib/date";

export const AgencyListPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");

  const { data: response, isLoading } = useGetAgenciesQuery({
    page,
    limit,
    search,
  });

  const columns = useMemo<ColumnDef<AgencyEntity>[]>(
    () => [
      {
        id: "agency",
        header: "Agency Organization",
        cell: ({ row }) => {
          const a = row.original;
          return (
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#2A1A50] text-[#6DF8FB] border border-[#362168]">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <div className="font-bold text-white text-sm flex items-center gap-2">
                  {a.name}
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#130538] text-[#A78BFA] border border-[#362168]">
                    {a.code}
                  </span>
                </div>
                <div className="text-xs text-slate-400">
                  Manager: {a.managerName} ({a.managerEmail})
                </div>
              </div>
            </div>
          );
        },
      },
      {
        id: "hosts",
        header: "Talent Roster",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
            <Users className="w-3.5 h-3.5 text-[#6DF8FB]" />
            {row.original.hostsCount} Creators
          </div>
        ),
      },
      {
        id: "commissionRate",
        header: "Commission Rate",
        cell: ({ row }) => (
          <span className="text-xs font-bold text-white px-2 py-0.5 rounded bg-[#2A1A50] border border-[#362168]">
            {row.original.monthlyCommissionRate}%
          </span>
        ),
      },
      {
        id: "financials",
        header: "Earnings & Settlement",
        cell: ({ row }) => {
          const a = row.original;
          return (
            <div className="space-y-0.5 text-xs">
              <div className="font-bold text-[#6DF8FB]">
                {formatMinorCurrency(a.totalEarningsMinor)}
              </div>
              <div className="text-slate-400 text-[11px]">
                Pending: {formatMinorCurrency(a.pendingSettlementMinor)}
              </div>
            </div>
          );
        },
      },
      {
        id: "diamondsSold",
        header: "Diamonds Distributed",
        cell: ({ row }) => (
          <span className="text-xs font-semibold text-slate-200">
            {formatDiamonds(row.original.diamondsSold)}
          </span>
        ),
      },
      {
        id: "status",
        header: "Contract Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: "createdAt",
        header: "Partner Since",
        cell: ({ row }) => (
          <span className="text-xs text-slate-400">
            {formatDate(row.original.createdAt)}
          </span>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Agency Partner Management"
        description="Oversee agency talent networks, monitor contract tiers, commission rates, and revenue allocations."
      />

      <div className="p-4 rounded-xl bg-[#1F1142] border border-[#362168] flex items-center justify-between">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search by agency name, code, manager..."
        />
      </div>

      <div className="space-y-0">
        <DataTable
          columns={columns}
          data={response?.data || []}
          isLoading={isLoading}
          emptyTitle="No agency partners found"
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

export default AgencyListPage;
