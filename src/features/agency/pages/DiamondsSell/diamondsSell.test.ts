import { describe, it, expect } from "vitest";
import {
  getAgencyStock,
  getAgencyDiamondStats,
  executeDiamondTransfer,
  buyWholesaleDiamonds,
} from "./mock/mockAgencyDiamonds";
import { getDiamondPackages } from "@/features/diamond-packages";

describe("Agency Diamond Reselling & Wholesale Distribution", () => {
  const agencyId = "agn-001";
  const agencyName = "Dream Agency";
  const agencyCode = "DRM-001";

  it("calculates initial agency diamond stats accurately", () => {
    const stats = getAgencyDiamondStats(agencyId);
    expect(stats.availableStock).toBeGreaterThan(0);
    expect(stats.totalSold).toBeGreaterThanOrEqual(0);
    expect(stats.totalRevenueBdt).toBeGreaterThanOrEqual(0);
  });

  it("successfully executes diamond transfer to host and deducts stock", () => {
    const initialStock = getAgencyStock(agencyId);
    const transferAmount = 5000;

    const sale = executeDiamondTransfer(
      agencyId,
      {
        recipientType: "HOST",
        recipientId: "hst-01",
        diamonds: transferAmount,
        sellingRatePer100: 55,
        paymentMethod: "CASH",
        note: "Automated test transfer",
      },
      agencyName
    );

    expect(sale.reference).toMatch(/^SL-\d+/);
    expect(sale.diamonds).toBe(transferAmount);
    expect(sale.profitBdt).toBeGreaterThan(0);

    const newStock = getAgencyStock(agencyId);
    expect(newStock).toBe(initialStock - transferAmount);
  });

  it("fails when transfer amount exceeds available wholesale stock", () => {
    const currentStock = getAgencyStock(agencyId);
    expect(() => {
      executeDiamondTransfer(
        agencyId,
        {
          recipientType: "HOST",
          recipientId: "hst-01",
          diamonds: currentStock + 9999999,
          sellingRatePer100: 55,
          paymentMethod: "CASH",
        },
        agencyName
      );
    }).toThrow(/Insufficient wholesale stock/);
  });

  it("places purchase order for diamond package from admin", () => {
    const activePackages = getDiamondPackages().filter((p) => p.status === "active");
    const targetPkg = activePackages[0];
    const initialStock = getAgencyStock(agencyId);

    const { purchaseOrder, autoCredited } = buyWholesaleDiamonds(
      agencyId,
      agencyName,
      agencyCode,
      {
        packageId: targetPkg.id,
        channel: "BKASH",
        senderNumber: "01711000222",
        transactionId: "TRX9999TEST",
        instantCreditDemo: true,
      }
    );

    expect(purchaseOrder.reference).toMatch(/^PO-\d+/);
    expect(purchaseOrder.diamonds).toBe(targetPkg.diamonds);
    expect(autoCredited).toBe(true);

    const afterStock = getAgencyStock(agencyId);
    expect(afterStock).toBe(initialStock + targetPkg.diamonds);
  });
});
