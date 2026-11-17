import React, { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Wallet } from "lucide-react";
import { toast } from "sonner";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { recordPackageSale } from "@/features/diamond-packages/mock/mockDiamondPackages";
import {
  approveBuyRequest,
  getBuyRequests,
  getPaymentDetails,
  rejectBuyRequest,
  savePaymentDetails,
} from "../../mock/mockBuyRequests";
import {
  BuyRequest,
  BuyRequestFilterState,
  BuyRequestTab,
  CHANNEL_LABEL,
  PaymentChannel,
  PaymentChannelDetails,
} from "../../types/buyRequest.types";
import {
  BuyRequestFilterBar,
  BuyRequestReviewModal,
  BuyRequestStatsCards,
  BuyRequestTable,
  PaymentDetailsModal,
} from "../../components";

const TABS: BuyRequestTab[] = ["ALL", "PENDING", "APPROVED", "REJECTED"];
const CHANNELS: Array<PaymentChannel | "ALL"> = ["ALL", "BKASH", "NAGAD", "ROCKET", "UPAY"];

function isTab(value: string | null): value is BuyRequestTab {
  return TABS.includes(value as BuyRequestTab);
}

function isChannel(value: string | null): value is PaymentChannel | "ALL" {
  return CHANNELS.includes(value as PaymentChannel | "ALL");
}

export const BuyRequestListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [requests, setRequests] = useState<BuyRequest[]>(() => getBuyRequests());
  const [paymentDetails, setPaymentDetails] = useState<PaymentChannelDetails[]>(() => getPaymentDetails());
  const [reviewing, setReviewing] = useState<BuyRequest | null>(null);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  const filters: BuyRequestFilterState = useMemo(() => {
    const pageSize = Number(searchParams.get("pageSize")) || 10;
    return {
      search: searchParams.get("search") || "",
      tab: isTab(searchParams.get("tab")) ? (searchParams.get("tab") as BuyRequestTab) : "PENDING",
      channel: isChannel(searchParams.get("channel"))
        ? (searchParams.get("channel") as PaymentChannel | "ALL")
        : "ALL",
      page: Number(searchParams.get("page")) || 1,
      pageSize: [10, 20, 50, 100].includes(pageSize) ? pageSize : 10,
    };
  }, [searchParams]);

  const updateFilters = useCallback(
    (patch: Partial<BuyRequestFilterState>) => {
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
      APPROVED: requests.filter((request) => request.status === "approved").length,
      REJECTED: requests.filter((request) => request.status === "rejected").length,
    }),
    [requests]
  );

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return requests
      .filter((request) => {
        if (filters.tab === "PENDING" && request.status !== "pending") return false;
        if (filters.tab === "APPROVED" && request.status !== "approved") return false;
        if (filters.tab === "REJECTED" && request.status !== "rejected") return false;
        if (filters.channel !== "ALL" && request.channel !== filters.channel) return false;
        if (!query) return true;
        return (
          request.userName.toLowerCase().includes(query) ||
          request.userCode.toLowerCase().includes(query) ||
          request.reference.toLowerCase().includes(query) ||
          request.senderNumber.includes(query) ||
          request.transactionId.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }, [requests, filters]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / filters.pageSize));
  const currentPage = Math.min(filters.page, pageCount);
  const pageItems = filtered.slice(
    (currentPage - 1) * filters.pageSize,
    currentPage * filters.pageSize
  );

  const handleApprove = (request: BuyRequest) => {
    const updated = approveBuyRequest(request.id);
    recordPackageSale(updated.packageId, updated.diamonds);
    setRequests(getBuyRequests());
    setReviewing(null);
    toast.success(
      `${updated.diamonds.toLocaleString("en-US")} diamonds credited to ${updated.userName} (${updated.userCode}).`
    );
  };

  const handleReject = (request: BuyRequest, reason: string) => {
    const updated = rejectBuyRequest(request.id, reason);
    setRequests(getBuyRequests());
    setReviewing(null);
    toast.success(`${updated.reference} rejected. No diamonds were added.`);
  };

  const handleSavePayment = (
    channel: PaymentChannel,
    input: Omit<PaymentChannelDetails, "channel">
  ) => {
    savePaymentDetails(channel, input);
    setPaymentDetails(getPaymentDetails());
    setIsPaymentOpen(false);
    toast.success(`${CHANNEL_LABEL[channel]} receive details saved.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Diamond Buy Requests
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Match the sender number and transaction ID, then pass diamonds to that user.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsPaymentOpen(true)}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs sm:text-sm font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full shadow-[0_0_15px_rgba(109,248,251,0.3)] transition-all cursor-pointer shrink-0"
        >
          <Wallet className="w-4 h-4" />
          Receive details
        </button>
      </div>

      <BuyRequestStatsCards
        requests={requests}
        selectedTab={filters.tab}
        onSelectTab={(tab) => updateFilters({ tab, page: 1 })}
      />

      <BuyRequestFilterBar
        filters={filters}
        onChange={updateFilters}
        onReset={() =>
          updateFilters({ search: "", tab: "PENDING", channel: "ALL", page: 1, pageSize: 10 })
        }
        tabCounts={tabCounts}
        totalResults={filtered.length}
      />

      <BuyRequestTable requests={pageItems} onReview={setReviewing} />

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

      <BuyRequestReviewModal
        request={reviewing}
        onClose={() => setReviewing(null)}
        onApprove={handleApprove}
        onReject={handleReject}
      />

      {isPaymentOpen && (
        <PaymentDetailsModal
          details={paymentDetails}
          onClose={() => setIsPaymentOpen(false)}
          onSave={handleSavePayment}
        />
      )}
    </div>
  );
};

export default BuyRequestListPage;
