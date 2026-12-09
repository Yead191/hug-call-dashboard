import { describe, expect, it } from "vitest";
import { hasStandardDiamondRate } from "./diamondPackage.types";

describe("diamond package exchange rate", () => {
  it("accepts package prices and quantities at 100 diamonds per taka", () => {
    expect(hasStandardDiamondRate(100, 10000)).toBe(true);
    expect(hasStandardDiamondRate(12.5, 1250)).toBe(true);
  });

  it("rejects package values that break the configured rate", () => {
    expect(hasStandardDiamondRate(100, 9999)).toBe(false);
    expect(hasStandardDiamondRate(0, 1)).toBe(false);
  });
});
