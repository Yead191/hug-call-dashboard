import {
  AgencyDiamondStats,
  AgencyPurchaseOrder,
  AgencySaleRecord,
  BuyPackageInput,
  DiamondTransferInput,
} from "../types/diamondSales.types";
import { getDiamondPackages, getSalePriceBdt } from "@/features/diamond-packages";
import { createBuyRequest } from "@/features/buy-requests/mock/mockBuyRequests";
import { getHostById, updateHostRecord } from "@/features/shared/mock/mockData";
import { getUserById, adjustUserDiamonds } from "@/features/users/mock/mockUsers";

// In-memory wholesale stock per agency
const agencyStocks: Record<string, number> = {
  "agn-001": 1250000, // Dream Agency starting reserve
};

// Default wholesale cost benchmark: ~৳48.5 per 100 diamonds
const DEFAULT_WHOLESALE_RATE_PER_100 = 48.5;

let salesStore: AgencySaleRecord[] = [
  {
    id: "sale-101",
    reference: "SL-9401",
    agencyId: "agn-001",
    recipientId: "hst-01",
    recipientCode: "HST-2041",
    recipientName: "Farhana Akter",
    recipientUsername: "farhana_live",
    recipientAvatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    recipientType: "HOST",
    diamonds: 50000,
    wholesaleCostBdt: 24250,
    sellingPriceBdt: 27500, // ৳55 / 100 diamonds
    profitBdt: 3250,
    paymentMethod: "CASH",
    note: "Stream PK Battle incentive allocation",
    createdAt: "2026-11-19T14:30:00Z",
  },
  {
    id: "sale-102",
    reference: "SL-9402",
    agencyId: "agn-001",
    recipientId: "usr-01",
    recipientCode: "USR-1001",
    recipientName: "Farhan Ahmed",
    recipientUsername: "farhan_vibe",
    recipientAvatar:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    recipientType: "USER",
    diamonds: 25000,
    wholesaleCostBdt: 12125,
    sellingPriceBdt: 14000, // ৳56 / 100 diamonds
    profitBdt: 1875,
    paymentMethod: "BKASH",
    note: "User requested bulk pack via WhatsApp",
    createdAt: "2026-11-19T10:15:00Z",
  },
  {
    id: "sale-103",
    reference: "SL-9403",
    agencyId: "agn-001",
    recipientId: "hst-02",
    recipientCode: "HST-2042",
    recipientName: "Nabila Rahman",
    recipientUsername: "nabila_r",
    recipientAvatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    recipientType: "HOST",
    diamonds: 100000,
    wholesaleCostBdt: 48500,
    sellingPriceBdt: 55000,
    profitBdt: 6500,
    paymentMethod: "BANK_TRANSFER",
    note: "Weekend live party event budget",
    createdAt: "2026-11-18T16:00:00Z",
  },
  {
    id: "sale-104",
    reference: "SL-9404",
    agencyId: "agn-001",
    recipientId: "usr-14",
    recipientCode: "USR-1044",
    recipientName: "Nusrat Jahan",
    recipientUsername: "nusrat_j",
    recipientAvatar:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    recipientType: "USER",
    diamonds: 10000,
    wholesaleCostBdt: 4850,
    sellingPriceBdt: 5600,
    profitBdt: 750,
    paymentMethod: "NAGAD",
    note: "Direct patron diamond top-up",
    createdAt: "2026-11-17T18:45:00Z",
  },
  {
    id: "sale-105",
    reference: "SL-9405",
    agencyId: "agn-001",
    recipientId: "hst-04",
    recipientCode: "HST-2044",
    recipientName: "Mitu Sultana",
    recipientUsername: "mitu_s",
    recipientAvatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    recipientType: "HOST",
    diamonds: 15000,
    wholesaleCostBdt: 7275,
    sellingPriceBdt: 7275,
    profitBdt: 0,
    paymentMethod: "INCENTIVE_GIFT",
    note: "Free giveaway grant from agency bonus",
    createdAt: "2026-11-16T12:00:00Z",
  },
];

let purchasesStore: AgencyPurchaseOrder[] = [
  {
    id: "po-101",
    reference: "PO-2401",
    agencyId: "agn-001",
    packageId: "pkg-07",
    packageName: "Crown (Wholesale Pack)",
    diamonds: 500000,
    priceBdt: 235000,
    channel: "BKASH",
    senderNumber: "01711000222",
    transactionId: "BKH91A23D8",
    status: "approved",
    submittedAt: "2026-11-10T11:00:00Z",
    reviewedAt: "2026-11-10T12:15:00Z",
  },
  {
    id: "po-102",
    reference: "PO-2402",
    agencyId: "agn-001",
    packageId: "pkg-08",
    packageName: "Vault Bulk Reserve",
    diamonds: 1000000,
    priceBdt: 470000,
    channel: "BKASH",
    senderNumber: "01711000222",
    transactionId: "BKH84P90L2",
    status: "approved",
    submittedAt: "2026-11-14T09:30:00Z",
    reviewedAt: "2026-11-14T10:45:00Z",
  },
];

export function getAgencyStock(agencyId: string): number {
  return agencyStocks[agencyId] ?? 250000;
}

export function getAgencyDiamondStats(agencyId: string): AgencyDiamondStats {
  const stock = getAgencyStock(agencyId);
  const sales = salesStore.filter((s) => s.agencyId === agencyId);
  const purchases = purchasesStore.filter((p) => p.agencyId === agencyId);

  const totalSold = sales.reduce((sum, s) => sum + s.diamonds, 0);
  const totalRevenueBdt = sales.reduce((sum, s) => sum + s.sellingPriceBdt, 0);
  const totalWholesaleCostBdt = sales.reduce((sum, s) => sum + s.wholesaleCostBdt, 0);
  const totalProfitBdt = sales.reduce((sum, s) => sum + s.profitBdt, 0);
  const totalPurchased = purchases
    .filter((p) => p.status === "approved")
    .reduce((sum, p) => sum + p.diamonds, 0);
  const pendingPurchaseCount = purchases.filter((p) => p.status === "pending").length;

  return {
    availableStock: stock,
    totalPurchased: totalPurchased || stock + totalSold,
    totalSold,
    totalRevenueBdt,
    totalWholesaleCostBdt,
    totalProfitBdt,
    pendingPurchaseCount,
  };
}

export function getAgencySales(agencyId: string): AgencySaleRecord[] {
  return salesStore
    .filter((s) => s.agencyId === agencyId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getAgencyPurchases(agencyId: string): AgencyPurchaseOrder[] {
  return purchasesStore
    .filter((p) => p.agencyId === agencyId)
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
}

export function executeDiamondTransfer(
  agencyId: string,
  input: DiamondTransferInput,
  agencyName: string = "Dream Agency"
): AgencySaleRecord {
  const currentStock = getAgencyStock(agencyId);
  if (input.diamonds <= 0) {
    throw new Error("Diamond amount must be greater than 0.");
  }
  if (input.diamonds > currentStock) {
    throw new Error(
      `Insufficient wholesale stock. You have ${currentStock.toLocaleString()} 💎 available.`
    );
  }

  let recipientName: string;
  let recipientUsername: string;
  let recipientAvatar: string;
  let recipientCode: string;

  if (input.recipientType === "HOST") {
    const host = getHostById(input.recipientId);
    if (!host) throw new Error("Host not found in roster.");
    recipientName = host.fullName;
    recipientUsername = host.username;
    recipientAvatar = host.profile;
    recipientCode = host.hostCode;

    // Credit host's diamond balance
    updateHostRecord(host.id, {
      totalEarningDiamonds: host.totalEarningDiamonds + input.diamonds,
      availableBalanceDiamonds: host.availableBalanceDiamonds + input.diamonds,
    });
  } else {
    // USER
    const user = getUserById(input.recipientId);
    if (!user) throw new Error("User not found on platform.");
    recipientName = user.fullName;
    recipientUsername = user.username;
    recipientAvatar = user.profile;
    recipientCode = user.userCode;

    // Credit user's wallet
    adjustUserDiamonds(user.id, {
      action: "CREDIT",
      amount: input.diamonds,
      reasonCategory: "EVENT_REWARD",
      adminNote: `Transferred by ${agencyName} wholesale seller`,
      ticketReference: `AGY-${Date.now().toString().slice(-6)}`,
    });
  }

  // Deduct from agency wholesale inventory
  agencyStocks[agencyId] = currentStock - input.diamonds;

  // Compute financials
  const wholesaleCostBdt = Math.round((input.diamonds / 100) * DEFAULT_WHOLESALE_RATE_PER_100);
  const sellingPriceBdt =
    input.paymentMethod === "INCENTIVE_GIFT"
      ? wholesaleCostBdt // 0 profit for gifts
      : Math.round((input.diamonds / 100) * (input.sellingRatePer100 || 55));
  const profitBdt =
    input.paymentMethod === "INCENTIVE_GIFT" ? 0 : Math.max(0, sellingPriceBdt - wholesaleCostBdt);

  const saleRecord: AgencySaleRecord = {
    id: `sale-${Date.now()}`,
    reference: `SL-${Math.floor(1000 + Math.random() * 9000)}`,
    agencyId,
    recipientId: input.recipientId,
    recipientCode,
    recipientName,
    recipientUsername,
    recipientAvatar,
    recipientType: input.recipientType,
    diamonds: input.diamonds,
    wholesaleCostBdt,
    sellingPriceBdt,
    profitBdt,
    paymentMethod: input.paymentMethod,
    note: input.note?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };

  salesStore = [saleRecord, ...salesStore];
  return saleRecord;
}

export function buyWholesaleDiamonds(
  agencyId: string,
  agencyName: string,
  agencyCode: string,
  input: BuyPackageInput
): { purchaseOrder: AgencyPurchaseOrder; autoCredited: boolean } {
  const allPackages = getDiamondPackages();
  const pkg = allPackages.find((p) => p.id === input.packageId);
  if (!pkg) throw new Error("Selected diamond package does not exist.");

  const salePriceBdt = getSalePriceBdt(pkg.priceBdt, pkg.discountType, pkg.discountValue);
  const isAutoCredit = Boolean(input.instantCreditDemo);

  // 1. Submit central Buy Request to Super Admin
  createBuyRequest({
    userId: agencyId,
    userCode: agencyCode || "AGENCY",
    userName: agencyName || "Agency Partner",
    packageId: pkg.id,
    packageName: pkg.name,
    diamonds: pkg.diamonds,
    priceBdt: salePriceBdt,
    channel: input.channel,
    senderNumber: input.senderNumber,
    transactionId: input.transactionId,
  });

  // 2. Create Agency Purchase Order record
  const purchaseOrder: AgencyPurchaseOrder = {
    id: `po-${Date.now()}`,
    reference: `PO-${Math.floor(1000 + Math.random() * 9000)}`,
    agencyId,
    packageId: pkg.id,
    packageName: `${pkg.name} (${pkg.diamonds.toLocaleString()} 💎)`,
    diamonds: pkg.diamonds,
    priceBdt: salePriceBdt,
    channel: input.channel,
    senderNumber: input.senderNumber,
    transactionId: input.transactionId,
    status: isAutoCredit ? "approved" : "pending",
    submittedAt: new Date().toISOString(),
    reviewedAt: isAutoCredit ? new Date().toISOString() : undefined,
  };

  purchasesStore = [purchaseOrder, ...purchasesStore];

  // If instant sandbox demo mode is chosen, immediately credit the stock
  if (isAutoCredit) {
    const current = getAgencyStock(agencyId);
    agencyStocks[agencyId] = current + pkg.diamonds;
  }

  return { purchaseOrder, autoCredited: isAutoCredit };
}
