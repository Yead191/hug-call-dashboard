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

const agencyDocumentSchema = z
  .custom<File>(
    (value) => typeof File !== "undefined" && value instanceof File,
    "Choose a document image"
  )
  .refine((file) => file.size > 0, "Choose a document image")
  .refine((file) => file.size <= 5 * 1024 * 1024, "Image must be 5 MB or smaller")
  .refine(
    (file) => ["image/png", "image/jpeg", "image/webp"].includes(file.type),
    "Use a PNG, JPG, or WebP image"
  );

export const agencyRegistrationSchema = z.object({
  ownerName: z.string().trim().min(2, "Enter at least 2 characters").max(60, "Maximum 60 characters"),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  contact: z.string().trim().min(6, "Enter at least 6 characters").max(20, "Maximum 20 characters"),
  agencyName: z.string().trim().min(2, "Enter at least 2 characters").max(60, "Maximum 60 characters"),
  nidNumber: z.string().trim().regex(/^\d{10,17}$/, "Enter 10-17 digits"),
  tinNumber: z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d{9,15}$/.test(value), "Enter 9-15 digits"),
  nidFront: agencyDocumentSchema,
  nidBack: agencyDocumentSchema,
});

export type AgencyRegistrationFormData = z.infer<typeof agencyRegistrationSchema>;

export const verifyOtpSchema = z.object({
  code: z
    .string()
    .min(4, "OTP code must be at least 4 digits")
    .max(6, "OTP code must be at most 6 digits")
    .regex(/^\d+$/, "OTP code must only contain digits"),
});

export type VerifyOtpFormData = z.infer<typeof verifyOtpSchema>;
