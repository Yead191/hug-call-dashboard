import React, { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowDownToLine } from "lucide-react";
import { toast } from "sonner";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import {
  getWithdrawalSettings,
  getWithdrawals,
  markWithdrawalPaid,
  rejectWithdrawal,
  saveWithdrawalSettings,
} from "../../mock/mockWithdrawals";
import {
  PaymentChannel,
  WithdrawalFilterState,
  WithdrawalRequest,
  WithdrawalSettings,
  WithdrawalTab,
  formatBdt,
} from "../../types/withdrawal.types";
import {
  WithdrawalDetailsModal,
  WithdrawalFilterBar,
  WithdrawalReviewModal,
  WithdrawalStatsCards,
  WithdrawalTable,
} from "../../components";

const TABS: WithdrawalTab[] = ["ALL", "PENDING", "PAID", "REJECTED"];
const CHANNELS: Array<PaymentChannel | "ALL"> = ["ALL", "BKASH", "NAGAD", "ROCKET", "UPAY"];

function isTab(value: string | null): value is WithdrawalTab {
  return TABS.includes(value as WithdrawalTab);
}

function isChannel(value: string | null): value is PaymentChannel | "ALL" {
  return CHANNELS.includes(value as PaymentChannel | "ALL");
}

export const WithdrawalListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [requests, setRequests] = useState<WithdrawalRequest[]>(() => getWithdrawals());
  const [settings, setSettings] = useState<WithdrawalSettings>(() => getWithdrawalSettings());
  const [reviewing, setReviewing] = useState<WithdrawalRequest | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const filters: WithdrawalFilterState = useMemo(() => {
    const pageSize = Number(searchParams.get("pageSize")) || 10;
    return {
      search: searchParams.get("search") || "",
      tab: isTab(searchParams.get("tab")) ? (searchParams.get("tab") as WithdrawalTab) : "PENDING",
      channel: isChannel(searchParams.get("channel"))
        ? (searchParams.get("channel") as PaymentChannel | "ALL")
        : "ALL",
      page: Number(searchParams.get("page")) || 1,
      pageSize: [10, 20, 50, 100].includes(pageSize) ? pageSize : 10,
    };
  }, [searchParams]);

  const updateFilters = useCallback(
    (patch: Partial<WithdrawalFilterState>) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(patch).forEach(([key, value]) => {
          if (
            value === undefined ||
            value === "" ||
            (key === "tab" && value === "PENDING") ||
            (key === "channel" && value === "ALL") ||
            (key === "page" && Number(value) <= 1) ||
            (key === "pageSize" && Number(value) === 10)
          ) {
            next.delete(key);
          } else {
            next.set(key, String(value));
          }
        });
        return next;
      });
    },
    [setSearchParams]
  );

  const tabCounts = useMemo(
    () => ({
      ALL: requests.length,
      PENDING: requests.filter((request) => request.status === "pending").length,
      PAID: requests.filter((request) => request.status === "paid").length,
      REJECTED: requests.filter((request) => request.status === "rejected").length,
    }),
    [requests]
  );

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return requests
      .filter((request) => {
        if (filters.tab === "PENDING" && request.status !== "pending") return false;
        if (filters.tab === "PAID" && request.status !== "paid") return false;
        if (filters.tab === "REJECTED" && request.status !== "rejected") return false;
        if (filters.channel !== "ALL" && request.channel !== filters.channel) return false;
        if (!query) return true;
        return (
          request.requesterName.toLowerCase().includes(query) ||
          request.requesterCode.toLowerCase().includes(query) ||
          request.reference.toLowerCase().includes(query) ||
          request.accountNumber.includes(query)
        );
      })
      .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
  }, [requests, filters]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / filters.pageSize));
  const currentPage = Math.min(filters.page, pageCount);
  const pageItems = filtered.slice(
    (currentPage - 1) * filters.pageSize,
    currentPage * filters.pageSize
  );

  const handlePaid = (request: WithdrawalRequest) => {
    const updated = markWithdrawalPaid(request.id);
    setRequests(getWithdrawals());
    setReviewing(null);
    toast.success(
      `${formatBdt(updated.amountBdt)} marked paid to ${updated.requesterName} (${updated.requesterCode}).`
    );
  };

  const handleReject = (request: WithdrawalRequest, reason: string) => {
    const updated = rejectWithdrawal(request.id, reason);
    setRequests(getWithdrawals());
    setReviewing(null);
    toast.success(`${updated.reference} rejected. Diamonds stay with ${updated.requesterName}.`);
  };

  const handleSaveSettings = (next: WithdrawalSettings) => {
    setSettings(saveWithdrawalSettings(next));
    setIsDetailsOpen(false);
    toast.success("Withdrawal details updated.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Withdrawals</h1>
          <p className="text-xs sm:text-sm text-slate-400">
            {settings.diamondsAmount.toLocaleString("en-US")} diamonds = {formatBdt(settings.takaAmount)}.{" "}
            {settings.exchangeNote}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsDetailsOpen(true)}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs sm:text-sm font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full shadow-[0_0_15px_rgba(109,248,251,0.3)] transition-all cursor-pointer shrink-0"
        >
          <ArrowDownToLine className="w-4 h-4" />
          Payout details
        </button>
      </div>

      <WithdrawalStatsCards
        requests={requests}
        selectedTab={filters.tab}
        onSelectTab={(tab) => updateFilters({ tab, page: 1 })}
      />

      <WithdrawalFilterBar
        filters={filters}
        onChange={updateFilters}
        onReset={() =>
          updateFilters({ search: "", tab: "PENDING", channel: "ALL", page: 1, pageSize: 10 })
        }
        tabCounts={tabCounts}
        totalResults={filtered.length}
      />

      <WithdrawalTable requests={pageItems} onReview={setReviewing} />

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

      <WithdrawalReviewModal
        request={reviewing}
        onClose={() => setReviewing(null)}
        onPaid={handlePaid}
        onReject={handleReject}
      />

      {isDetailsOpen && (
        <WithdrawalDetailsModal
          settings={settings}
          onClose={() => setIsDetailsOpen(false)}
          onSave={handleSaveSettings}
        />
      )}
    </div>
  );
};

export default WithdrawalListPage;
