import React, { useState, useMemo } from "react";
import {
  Send,
  PlusCircle,
  ShoppingBag,
  History,
  Grid,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import {
  DiamondSalesStatsCards,
  BuyWholesaleModal,
  SellTransferModal,
  SalesLedgerTable,
  PurchaseOrdersTable,
  WholesalePackagesGrid,
} from "./components";
import {
  getAgencyDiamondStats,
  getAgencySales,
  getAgencyPurchases,
} from "./mock/mockAgencyDiamonds";

type ActiveTab = "sales" | "orders" | "catalog";

export const DiamondsSellPage: React.FC = () => {
  const { user } = useAuth();
  const agencyId = user?.agencyId || "agn-001";
  const agencyName = user?.agencyName || "Dream Agency";
  const agencyCode = user?.role === "AGENCY" ? "DRM-001" : "AGENCY";

  const [tick, setTick] = useState(0);
  const [activeTab, setActiveTab] = useState<ActiveTab>("sales");
  const [isBuyModalOpen, setIsBuyModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [preselectedPkgId, setPreselectedPkgId] = useState<string | undefined>();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stats = useMemo(() => getAgencyDiamondStats(agencyId), [agencyId, tick]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const sales = useMemo(() => getAgencySales(agencyId), [agencyId, tick]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const purchases = useMemo(() => getAgencyPurchases(agencyId), [agencyId, tick]);

  const handleRefresh = () => setTick((v) => v + 1);

  const handleOpenBuyWithPackage = (pkgId: string) => {
    setPreselectedPkgId(pkgId);
    setIsBuyModalOpen(true);
  };

  const handleOpenBuyGeneral = () => {
    setPreselectedPkgId(undefined);
    setIsBuyModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header with Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Diamond Distribution & Reselling
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Purchase wholesale packages from Platform Admin, manage inventory, and distribute diamonds to contracted hosts or platform clients.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleOpenBuyGeneral}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1F1142] border border-[#362168] hover:border-[#6DF8FB]/50 text-xs font-bold text-white transition-all cursor-pointer shadow-md"
          >
            <PlusCircle className="w-3.5 h-3.5 text-[#6DF8FB]" />
            <span>Buy Wholesale</span>
          </button>

          <button
            onClick={() => setIsTransferModalOpen(true)}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#6DF8FB] hover:bg-[#56dbe0] text-[#130538] text-xs font-bold shadow-lg shadow-[#6DF8FB]/20 transition-all cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Sell / Transfer Diamonds</span>
          </button>
        </div>
      </div>

      {/* Top Strip: 4 KPI Cards */}
      <DiamondSalesStatsCards
        stats={stats}
        onOpenBuyModal={handleOpenBuyGeneral}
        onOpenTransferModal={() => setIsTransferModalOpen(true)}
      />

      {/* Navigation Tabs */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#362168] pb-3">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#130538] border border-[#362168]">
            <button
              onClick={() => setActiveTab("sales")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === "sales"
                  ? "bg-[#6DF8FB] text-[#130538] shadow-md shadow-[#6DF8FB]/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Sales & Distribution Ledger</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-black/20">
                {sales.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("orders")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === "orders"
                  ? "bg-[#6DF8FB] text-[#130538] shadow-md shadow-[#6DF8FB]/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Purchase Orders (From Admin)</span>
              {stats.pendingPurchaseCount > 0 ? (
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300">
                  {stats.pendingPurchaseCount} pending
                </span>
              ) : (
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-black/20">
                  {purchases.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("catalog")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === "catalog"
                  ? "bg-[#6DF8FB] text-[#130538] shadow-md shadow-[#6DF8FB]/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Wholesale Packages Store</span>
            </button>
          </div>

          <div className="text-xs text-slate-400">
            Agency Wholesale Account: <strong className="text-white">{agencyName}</strong>
          </div>
        </div>

        {/* Tab Views */}
        {activeTab === "sales" && <SalesLedgerTable sales={sales} />}

        {activeTab === "orders" && (
          <PurchaseOrdersTable
            purchases={purchases}
            onOpenBuyModal={handleOpenBuyGeneral}
          />
        )}

        {activeTab === "catalog" && (
          <WholesalePackagesGrid onSelectPackage={handleOpenBuyWithPackage} />
        )}
      </div>

      {/* Buy Wholesale Modal */}
      <BuyWholesaleModal
        agencyId={agencyId}
        agencyName={agencyName}
        agencyCode={agencyCode}
        isOpen={isBuyModalOpen}
        preselectedPackageId={preselectedPkgId}
        onClose={() => setIsBuyModalOpen(false)}
        onSuccess={handleRefresh}
      />

      {/* Sell / Transfer Modal */}
      <SellTransferModal
        agencyId={agencyId}
        agencyName={agencyName}
        availableStock={stats.availableStock}
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        onSuccess={handleRefresh}
      />
    </div>
  );
};

export default DiamondsSellPage;
