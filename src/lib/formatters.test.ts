import { describe, it, expect } from "vitest";
import {
  formatMinorCurrency,
  formatCurrency,
  formatCompactNumber,
  formatNumber,
  formatDiamonds,
} from "./formatters";

describe("Financial & Numeric Formatters", () => {
  it("formats minor units (cents) into USD currency safely", () => {
    expect(formatMinorCurrency(150000, "USD")).toBe("$1,500.00");
    expect(formatMinorCurrency(999, "USD")).toBe("$9.99");
    expect(formatMinorCurrency(0, "USD")).toBe("$0.00");
  });

  it("formats major currency amounts", () => {
    expect(formatCurrency(49.99, "USD")).toBe("$49.99");
  });

  it("formats numbers with comma separators", () => {
    expect(formatNumber(142580)).toBe("142,580");
  });

  it("formats compact numbers for KPI stats", () => {
    expect(formatCompactNumber(1500000)).toBe("1.5M");
    expect(formatCompactNumber(25000)).toBe("25K");
  });

  it("formats diamond amounts with diamond icon", () => {
    expect(formatDiamonds(50000)).toBe("50,000 💎");
  });
});
