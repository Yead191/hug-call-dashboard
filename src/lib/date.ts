import { format, parseISO, isValid } from "date-fns";

export function formatDate(
  date: string | Date | number | null | undefined,
  pattern = "MMM dd, yyyy"
): string {
  if (!date) return "—";
  try {
    const d = typeof date === "string" ? parseISO(date) : new Date(date);
    return isValid(d) ? format(d, pattern) : "—";
  } catch {
    return "—";
  }
}

export function formatDateTime(
  date: string | Date | number | null | undefined,
  pattern = "MMM dd, yyyy HH:mm"
): string {
  return formatDate(date, pattern);
}

export function formatRelativeDate(
  date: string | Date | number | null | undefined
): string {
  return formatDate(date, "MMM dd, yyyy hh:mm a");
}
