import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export const agencyRegisterSchema = z
  .object({
    agencyName: z.string().trim().min(2, "Agency name is required"),
    ownerName: z.string().trim().min(2, "Owner name is required"),
    phone: z.string().trim().min(6, "Enter a phone number"),
    email: z.string().trim().min(1, "Email is required").email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm the password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type AgencyRegisterFormData = z.infer<typeof agencyRegisterSchema>;

export const verifyOtpSchema = z.object({
  code: z
    .string()
    .min(4, "OTP code must be at least 4 digits")
    .max(6, "OTP code must be at most 6 digits")
    .regex(/^\d+$/, "OTP code must only contain digits"),
});

export type VerifyOtpFormData = z.infer<typeof verifyOtpSchema>;
