import { getImageUrl } from "@/lib/getImageUrl";

export function getUserProfileImageUrl(profile?: string | null): string | undefined {
  return getImageUrl(profile) || undefined;
}

export function getLoginTypeLabel(loginType?: string | null): string | undefined {
  if (!loginType) return undefined;
  if (loginType.toLowerCase() === "google") return "Google";
  if (loginType.toLowerCase() === "apple") return "Apple";
  if (loginType.toLowerCase() === "email") return "Email";
  return loginType.charAt(0).toUpperCase() + loginType.slice(1);
}

export function formatUserDate(value?: string | null, includeTime = false): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    ...(includeTime ? { timeStyle: "short" as const } : {}),
  }).format(date);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function getApiErrorMessage(error: unknown): string {
  if (!isRecord(error)) return "Something went wrong. Please try again.";

  if (isRecord(error.data)) {
    const data = error.data;
    if (typeof data.message === "string" && data.message.trim()) return data.message;
    if (Array.isArray(data.errorMessages)) {
      const firstMessage = data.errorMessages.find(
        (item): item is { message: string } =>
          isRecord(item) && typeof item.message === "string"
      );
      if (firstMessage) return firstMessage.message;
    }
  }

  if (typeof error.error === "string" && error.error.trim()) return error.error;
  if (typeof error.message === "string" && error.message.trim()) return error.message;
  return "Something went wrong. Please try again.";
}

export function getApiErrorStatus(error: unknown): number | undefined {
  return isRecord(error) && typeof error.status === "number" ? error.status : undefined;
}
