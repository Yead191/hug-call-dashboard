import { z } from "zod";

const envSchema = z.object({
  VITE_APP_NAME: z.string().default("HugCall Dashboard"),
  VITE_API_URL: z.string().default("/api/v1"),
  VITE_ENABLE_MOCK_API: z
    .string()
    .default("true")
    .transform((val) => val === "true" || val === "1"),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.format());
  throw new Error("Invalid application environment configuration.");
}

export const env = parsed.data;
