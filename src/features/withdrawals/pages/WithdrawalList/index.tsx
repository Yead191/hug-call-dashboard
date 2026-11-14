import React, { useState, useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { CheckCircle2, XCircle, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import {
  useGetWithdrawalsQuery,
  useApproveWithdrawalMutation,
  useRejectWithdrawalMutation,
} from "../../api/withdrawalsApi";
import { WithdrawalEntity } from "@/mocks/data/mockEntities";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/common/DataTable";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { SearchInput } from "@/components/common/SearchInput";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { PermissionGate } from "@/components/common/PermissionGate";
import { formatMinorCurrency } from "@/lib/formatters";
import { formatDateTime } from "@/lib/date";

export const WithdrawalListPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedWithdrawal, setSelectedWithdrawal] = useState<WithdrawalEntity | null>(null);
  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);

  const { data: response, isLoading } = useGetWithdrawalsQuery({
    page,
    limit,
    search,
    status: statusFilter,
  });

  const [approveWithdrawal, { isLoading: isApproving }] = useApproveWithdrawalMutation();
  const [rejectWithdrawal, { isLoading: isRejecting }] = useRejectWithdrawalMutation();

  const handleApprove = async () => {
    if (!selectedWithdrawal) return;
    try {
      await approveWithdrawal({ id: selectedWithdrawal.id }).unwrap();
      toast.success(`Withdrawal ${selectedWithdrawal.reference} marked as APPROVED.`);
      setIsApproveOpen(false);
    } catch {
      toast.error("Failed to approve withdrawal.");
    }
  };

  const handleReject = async () => {
    if (!selectedWithdrawal) return;
    try {
      await rejectWithdrawal({
        id: selectedWithdrawal.id,
        reason: "Compliance review failure / Invalid bank details",
      }).unwrap();
      toast.success(`Withdrawal ${selectedWithdrawal.reference} has been rejected.`);
      setIsRejectOpen(false);
    } catch {
      toast.error("Failed to reject withdrawal.");
    }
  };

  const columns = useMemo<ColumnDef<WithdrawalEntity>[]>(
    () => [
      {
        id: "reference",
        header: "Payout Reference",
        cell: ({ row }) => (
          <div className="space-y-0.5">
            <span className="font-mono text-xs font-bold text-white">
              {row.original.reference}
            </span>
            <div className="text-[11px] text-slate-400">
              {formatDateTime(row.original.requestedAt)}
            </div>
          </div>
        ),
      },
      {
        id: "beneficiary",
        header: "Beneficiary",
        cell: ({ row }) => {
          const w = row.original;
          return (
            <div className="space-y-0.5">
              <span className="font-semibold text-white text-xs">
                {w.userName}
              </span>
              <div className="text-[11px] text-[#A78BFA]">
                {w.userRole}
              </div>
            </div>
          );
        },
      },
      {
        id: "amount",
        header: "Payout Amount",
        cell: ({ row }) => (
          <div className="text-sm font-extrabold text-[#6DF8FB]">
            {formatMinorCurrency(row.original.amountMinor, row.original.currency)}
          </div>
        ),
      },
      {
        id: "method",
        header: "Destination Details",
        cell: ({ row }) => {
          const w = row.original;
          return (
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#2A1A50] text-slate-300 border border-[#362168]">
                {w.method.replace("_", " ")}
              </span>
              <div className="text-xs text-slate-400 truncate max-w-[200px]" title={w.accountDetails}>
                {w.accountDetails}
              </div>
            </div>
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
        header: "Compliance Decision",
        cell: ({ row }) => {
          const w = row.original;
          if (w.status !== "PENDING") {
            return (
              <span className="text-xs text-slate-500 italic">
                Processed {w.reviewedBy ? `by ${w.reviewedBy}` : ""}
              </span>
            );
          }

          return (
            <div className="flex items-center gap-2">
              <PermissionGate permission="withdrawals:approve">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedWithdrawal(w);
                    setIsApproveOpen(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Approve
                </button>
              </PermissionGate>

              <PermissionGate permission="withdrawals:reject">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedWithdrawal(w);
                    setIsRejectOpen(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Reject
                </button>
              </PermissionGate>
            </div>
          );
        },
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Withdrawal Settlement Queue"
        description="Verify financial payout requests, authenticate account ownership details, and dispatch payouts."
      />

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl bg-[#1F1142] border border-[#362168]">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search by reference, recipient, bank..."
        />

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="w-full sm:w-auto px-3 py-2 text-xs rounded-lg bg-[#130538] border border-[#362168] text-white focus:outline-none focus:border-[#6DF8FB] cursor-pointer"
        >
          <option value="ALL">All Payout Statuses</option>
          <option value="PENDING">Pending Review Only</option>
          <option value="APPROVED">Approved</option>
          <option value="PAID">Paid Out</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <div className="space-y-0">
        <DataTable
          columns={columns}
          data={response?.data || []}
          isLoading={isLoading}
          emptyTitle="No withdrawal requests found"
          emptyDescription="Payout queue is currently clear."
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

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        isOpen={isApproveOpen}
        onClose={() => setIsApproveOpen(false)}
        onConfirm={handleApprove}
        title={`Approve Withdrawal: ${selectedWithdrawal?.reference}?`}
        description={`Confirm approval of payout ${selectedWithdrawal ? formatMinorCurrency(selectedWithdrawal.amountMinor, selectedWithdrawal.currency) : ""} to ${selectedWithdrawal?.userName} (${selectedWithdrawal?.accountDetails}). Note: This action logs an audit record.`}
        confirmLabel="Approve Payout"
        isLoading={isApproving}
        icon={ShieldCheck}
      />

      <ConfirmDialog
        isOpen={isRejectOpen}
        onClose={() => setIsRejectOpen(false)}
        onConfirm={handleReject}
        title={`Reject Withdrawal: ${selectedWithdrawal?.reference}?`}
        description={`Are you sure you want to reject this payout request for ${selectedWithdrawal?.userName}? The held balance will be returned to the beneficiary's wallet.`}
        confirmLabel="Confirm Rejection"
        isDestructive
        isLoading={isRejecting}
        icon={XCircle}
      />
    </div>
  );
};

export default WithdrawalListPage;
