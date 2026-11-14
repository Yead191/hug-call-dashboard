import React, { useState, useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { CheckCircle2, XCircle, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import {
  useGetBuyRequestsQuery,
  useApproveBuyRequestMutation,
  useRejectBuyRequestMutation,
} from "../../api/buyRequestsApi";
import { BuyRequestEntity } from "@/mocks/data/mockEntities";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/common/DataTable";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { SearchInput } from "@/components/common/SearchInput";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { PermissionGate } from "@/components/common/PermissionGate";
import { formatMinorCurrency, formatDiamonds } from "@/lib/formatters";
import { formatDateTime } from "@/lib/date";

export const BuyRequestListPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedRequest, setSelectedRequest] = useState<BuyRequestEntity | null>(null);
  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);

  const { data: response, isLoading } = useGetBuyRequestsQuery({
    page,
    limit,
    search,
    status: statusFilter,
  });

  const [approveRequest, { isLoading: isApproving }] = useApproveBuyRequestMutation();
  const [rejectRequest, { isLoading: isRejecting }] = useRejectBuyRequestMutation();

  const handleApprove = async () => {
    if (!selectedRequest) return;
    try {
      await approveRequest(selectedRequest.id).unwrap();
      toast.success(`Order ${selectedRequest.reference} approved. Diamonds allocated.`);
      setIsApproveOpen(false);
    } catch {
      toast.error("Failed to approve order.");
    }
  };

  const handleReject = async () => {
    if (!selectedRequest) return;
    try {
      await rejectRequest({
        id: selectedRequest.id,
        reason: "Payment verification unconfirmed",
      }).unwrap();
      toast.success(`Order ${selectedRequest.reference} rejected.`);
      setIsRejectOpen(false);
    } catch {
      toast.error("Failed to reject order.");
    }
  };

  const columns = useMemo<ColumnDef<BuyRequestEntity>[]>(
    () => [
      {
        id: "reference",
        header: "Order Reference",
        cell: ({ row }) => (
          <div className="space-y-0.5">
            <span className="font-mono text-xs font-bold text-white">
              {row.original.reference}
            </span>
            <div className="text-[11px] text-slate-400">
              {formatDateTime(row.original.submittedAt)}
            </div>
          </div>
        ),
      },
      {
        id: "user",
        header: "Customer",
        cell: ({ row }) => (
          <span className="text-xs font-semibold text-white">
            {row.original.userName}
          </span>
        ),
      },
      {
        id: "package",
        header: "Purchased Package",
        cell: ({ row }) => {
          const b = row.original;
          return (
            <div className="space-y-0.5 text-xs">
              <span className="font-bold text-white">{b.packageName}</span>
              <div className="text-[#6DF8FB] font-semibold">
                {formatDiamonds(b.diamondsAmount)}
              </div>
            </div>
          );
        },
      },
      {
        id: "price",
        header: "Price Paid",
        cell: ({ row }) => (
          <span className="text-xs font-bold text-emerald-400">
            {formatMinorCurrency(row.original.priceMinor, row.original.currency)}
          </span>
        ),
      },
      {
        id: "method",
        header: "Payment Method",
        cell: ({ row }) => (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#2A1A50] text-slate-300 border border-[#362168]">
            {row.original.paymentMethod.replace("_", " ")}
          </span>
        ),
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
          const b = row.original;
          if (b.status !== "PENDING") {
            return <span className="text-xs text-slate-500">Processed</span>;
          }

          return (
            <div className="flex items-center gap-2">
              <PermissionGate permission="buy_requests:approve">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRequest(b);
                    setIsApproveOpen(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Credit
                </button>
              </PermissionGate>

              <PermissionGate permission="buy_requests:reject">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRequest(b);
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
        title="Diamond Buy Requests"
        description="Verify manual wire and alternative gateway payments before crediting diamond assets."
      />

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl bg-[#1F1142] border border-[#362168]">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search by order ID, customer, package..."
        />

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="w-full sm:w-auto px-3 py-2 text-xs rounded-lg bg-[#130538] border border-[#362168] text-white focus:outline-none focus:border-[#6DF8FB] cursor-pointer"
        >
          <option value="ALL">All Order Statuses</option>
          <option value="PENDING">Pending Review</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <div className="space-y-0">
        <DataTable
          columns={columns}
          data={response?.data || []}
          isLoading={isLoading}
          emptyTitle="No buy requests found"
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
        isOpen={isApproveOpen}
        onClose={() => setIsApproveOpen(false)}
        onConfirm={handleApprove}
        title={`Approve Order: ${selectedRequest?.reference}?`}
        description={`Confirm receipt of ${selectedRequest ? formatMinorCurrency(selectedRequest.priceMinor, selectedRequest.currency) : ""} for ${selectedRequest?.userName}. This will credit ${selectedRequest?.diamondsAmount.toLocaleString()} diamonds to their wallet.`}
        confirmLabel="Approve & Credit Diamonds"
        isLoading={isApproving}
        icon={ShieldCheck}
      />

      <ConfirmDialog
        isOpen={isRejectOpen}
        onClose={() => setIsRejectOpen(false)}
        onConfirm={handleReject}
        title={`Reject Order: ${selectedRequest?.reference}?`}
        description={`Are you sure you want to reject this diamond order for ${selectedRequest?.userName}?`}
        confirmLabel="Reject Order"
        isDestructive
        isLoading={isRejecting}
        icon={XCircle}
      />
    </div>
  );
};

export default BuyRequestListPage;
