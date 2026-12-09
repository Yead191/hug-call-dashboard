import { describe, expect, it } from "vitest";
import { isValidPaymentPhoneNumber } from "./paymentMethodValidation";

describe("payment receiving phone validation", () => {
  it("accepts 10 to 15 digits with an optional leading plus", () => {
    expect(isValidPaymentPhoneNumber("0171234567")).toBe(true);
    expect(isValidPaymentPhoneNumber("+8801712345678")).toBe(true);
    expect(isValidPaymentPhoneNumber("123456789012345")).toBe(true);
  });

  it("rejects out-of-range lengths and formatted phone strings", () => {
    expect(isValidPaymentPhoneNumber("123456789")).toBe(false);
    expect(isValidPaymentPhoneNumber("1234567890123456")).toBe(false);
    expect(isValidPaymentPhoneNumber("017-12345678")).toBe(false);
    expect(isValidPaymentPhoneNumber("++8801712345678")).toBe(false);
  });
});
