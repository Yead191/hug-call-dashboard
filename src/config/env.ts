import { z } from "zod";

const envSchema = z.object({
  VITE_APP_NAME: z.string().default("HugCall Dashboard"),
  VITE_API_URL: z
    .string()
    .default("http://193.168.195.108:9000/api/v1")
    .transform((val) => val.replace(/\/+$/, "")),
  VITE_ENABLE_MOCK_API: z
    .string()
    .default("true")
    .transform((val) => val === "true" || val === "1"),
  VITE_AUTH_WITH_CREDENTIALS: z
    .string()
    .default("false")
    .transform((val) => val === "true" || val === "1"),
  VITE_ASSET_URL: z
    .string()
    .optional()
    .transform((val) => (val ? val.replace(/\/+$/, "") : "")),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.format());
  throw new Error("Invalid application environment configuration.");
}

export const env = parsed.data;
