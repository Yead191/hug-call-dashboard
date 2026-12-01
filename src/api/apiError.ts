import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { BackendErrorDetail } from "@/types/auth.types";

export interface NormalizedError {
  status: number | "FETCH_ERROR" | "PARSING_ERROR" | "TIMEOUT_ERROR" | "CUSTOM_ERROR";
  message: string;
  errorType?: string;
  errorMessages?: BackendErrorDetail[];
  fieldErrors?: Record<string, string[]>;
}

interface RawBackendErrorBody {
  success?: boolean;
  message?: string;
  errorType?: string;
  errorMessages?: BackendErrorDetail[];
  errors?: Record<string, string[]>;
}

function buildFieldErrors(
  data?: RawBackendErrorBody
): Record<string, string[]> | undefined {
  if (data?.errors) return data.errors;
  if (!data?.errorMessages?.length) return undefined;

  const mapped: Record<string, string[]> = {};
  for (const item of data.errorMessages) {
    if (!item.path) continue;
    mapped[item.path] = mapped[item.path]
      ? [...mapped[item.path], item.message]
      : [item.message];
  }
  return Object.keys(mapped).length > 0 ? mapped : undefined;
}

export function normalizeApiError(error: unknown): NormalizedError {
  if (!error) {
    return {
      status: "CUSTOM_ERROR",
      message: "An unexpected error occurred. Please try again.",
    };
  }

  if (typeof error === "object" && "status" in error) {
    const fetchError = error as FetchBaseQueryError;
    const data = fetchError.data as RawBackendErrorBody | undefined;

    const apiMessage =
      data?.message ||
      data?.errorMessages?.find((e) => Boolean(e.message))?.message;

    let message = apiMessage || "A network or server error occurred.";

    if (fetchError.status === "FETCH_ERROR") {
      message = apiMessage || "Unable to reach the server. Please check your connection.";
    } else if (fetchError.status === 401) {
      message = apiMessage || "Session expired or unauthorized. Please log in again.";
    } else if (fetchError.status === 403) {
      message = apiMessage || "You do not have permission to perform this action.";
    } else if (fetchError.status === 404) {
      message = apiMessage || "The requested resource was not found.";
    } else if (fetchError.status === 409) {
      message = apiMessage || "A conflict occurred with an existing record.";
    } else if (fetchError.status === 422) {
      message = apiMessage || "Validation failed. Please review the highlighted fields.";
    } else if (fetchError.status === 429) {
      message = apiMessage || "Rate limit exceeded. Please wait a moment and try again.";
    } else if (typeof fetchError.status === "number" && fetchError.status >= 500) {
      message = apiMessage || "Server error. Please contact system operations if the issue persists.";
    }

    return {
      status: fetchError.status,
      message,
      errorType: data?.errorType,
      errorMessages: data?.errorMessages,
      fieldErrors: buildFieldErrors(data),
    };
  }

  if (error instanceof Error) {
    return {
      status: "CUSTOM_ERROR",
      message: error.message,
    };
  }

  return {
    status: "CUSTOM_ERROR",
    message: String(error),
  };
}
