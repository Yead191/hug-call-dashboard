import { describe, expect, it } from "vitest";
import {
  normalizeWithdrawalMethod,
  validateWithdrawalMethods,
} from "./withdrawalSettings";

describe("withdrawal method settings validation", () => {
  it("normalizes names and accepts valid lowercase method lists", () => {
    expect(normalizeWithdrawalMethod("  Bkash  ")).toBe("bkash");
    expect(validateWithdrawalMethods(["bkash", "cell_fin", "rocket-2"])).toBeNull();
  });

  it("rejects empty, oversized, duplicate and invalid names", () => {
    expect(validateWithdrawalMethods([])).toContain("between 1 and 20");
    expect(validateWithdrawalMethods(Array.from({ length: 21 }, (_, index) => `m${index}`))).toContain("between 1 and 20");
    expect(validateWithdrawalMethods(["bkash", "bkash"])).toContain("unique");
    expect(validateWithdrawalMethods(["Bkash"])).toContain("lowercase");
    expect(validateWithdrawalMethods(["a"])).toContain("2–30");
    expect(validateWithdrawalMethods(["a".repeat(31)])).toContain("2–30");
  });
});
