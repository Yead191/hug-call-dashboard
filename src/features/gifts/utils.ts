import { normalizeApiError } from "@/api/apiError";
import type { Gift } from "@/api/giftsApi";
import { APP_CONFIG } from "@/config/app.config";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function getGiftCategoryId(gift: Gift): string {
  return typeof gift.category === "string" ? gift.category : gift.category._id;
}

export function getGiftFieldErrors(error: unknown): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  const normalizedErrors = normalizeApiError(error).fieldErrors;
  if (normalizedErrors) {
    Object.entries(normalizedErrors).forEach(([field, messages]) => {
      const inputName = field.split(/[.[\]]+/).filter(Boolean).pop();
      if (inputName && messages[0]) fieldErrors[inputName] = messages[0];
    });
  }

  if (!isRecord(error) || !isRecord(error.data)) return fieldErrors;
  const rawErrors = error.data.errors;
  if (Array.isArray(rawErrors)) {
    rawErrors.forEach((item) => {
      if (!isRecord(item) || typeof item.message !== "string") return;
      const path = Array.isArray(item.path) ? item.path : [];
      const field = path[path.length - 1];
      if (typeof field === "string" && field) fieldErrors[field] = item.message;
    });
  }

  return fieldErrors;
}

export function formatGiftPrice(price: number): string {
  return new Intl.NumberFormat("en-US").format(price);
}

export function getGiftAssetUrl(path?: string | null): string {
  if (!path || !path.trim()) return "";
  const trimmed = path.trim();
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return trimmed;
  }
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  const apiHost = APP_CONFIG.apiUrl.replace(/\/api\/v1\/?$/i, "").replace(/\/$/, "");
  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${apiHost}${normalizedPath}`;
}
