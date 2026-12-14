import { describe, it, expect } from "vitest";
import {
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyOtpSchema,
  agencyRegistrationSchema,
} from "./auth.schemas";

describe("Auth Validation Schemas", () => {
  it("validates login schema correctly", () => {
    const valid = loginSchema.safeParse({
      email: "superadmin@hugcall.com",
      password: "Password123!",
      rememberMe: true,
    });
    expect(valid.success).toBe(true);

    const invalidEmail = loginSchema.safeParse({
      email: "invalid-email",
      password: "Password123!",
    });
    expect(invalidEmail.success).toBe(false);

    const shortPassword = loginSchema.safeParse({
      email: "admin@hugcall.com",
      password: "123",
    });
    expect(shortPassword.success).toBe(false);
  });

  it("validates forgot password schema", () => {
    expect(forgotPasswordSchema.safeParse({ email: "test@hugcall.com" }).success).toBe(true);
    expect(forgotPasswordSchema.safeParse({ email: "invalid" }).success).toBe(false);
  });

  it("validates reset password schema and password matching", () => {
    const match = resetPasswordSchema.safeParse({
      password: "SecurePassword123",
      confirmPassword: "SecurePassword123",
    });
    expect(match.success).toBe(true);

    const mismatch = resetPasswordSchema.safeParse({
      password: "SecurePassword123",
      confirmPassword: "DifferentPassword123",
    });
    expect(mismatch.success).toBe(false);
  });

  it("validates 6-digit OTP schema", () => {
    expect(verifyOtpSchema.safeParse({ code: "123456" }).success).toBe(true);
    expect(verifyOtpSchema.safeParse({ code: "123" }).success).toBe(false);
    expect(verifyOtpSchema.safeParse({ code: "1234567" }).success).toBe(false);
  });

  it("validates public agency registration fields and document constraints", () => {
    const document = new File(["nid"], "nid.png", { type: "image/png" });
    const validRegistration = {
      ownerName: "Agency Owner",
      email: "owner@example.com",
      contact: "+8801700000000",
      agencyName: "Hug Agency",
      nidNumber: "1234567890123",
      tinNumber: "",
      nidFront: document,
      nidBack: document,
    };

    expect(agencyRegistrationSchema.safeParse(validRegistration).success).toBe(true);
    expect(
      agencyRegistrationSchema.safeParse({
        ...validRegistration,
        nidNumber: "12345",
        tinNumber: "not-a-number",
        nidBack: new File(["bad"], "nid.gif", { type: "image/gif" }),
      }).success
    ).toBe(false);
    expect(
      agencyRegistrationSchema.safeParse({
        ...validRegistration,
        nidFront: undefined,
      }).success
    ).toBe(false);
  });
});
