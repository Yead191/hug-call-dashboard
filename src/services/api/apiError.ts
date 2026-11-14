import { FetchBaseQueryError } from "@reduxjs/toolkit/query";

export interface NormalizedError {
  status: number | "FETCH_ERROR" | "PARSING_ERROR" | "TIMEOUT_ERROR" | "CUSTOM_ERROR";
  message: string;
  fieldErrors?: Record<string, string[]>;
}

export function normalizeApiError(error: unknown): NormalizedError {
  if (!error) {
    return {
      status: "CUSTOM_ERROR",
      message: "An unexpected error occurred. Please try again.",
    };
  }

  // FetchBaseQueryError
  if (typeof error === "object" && "status" in error) {
    const fetchError = error as FetchBaseQueryError;
    const data = fetchError.data as { message?: string; errors?: Record<string, string[]> } | undefined;

    let message = data?.message || "A network or server error occurred.";

    if (fetchError.status === 401) {
      message = "Session expired or unauthorized. Please log in again.";
    } else if (fetchError.status === 403) {
      message = "You do not have permission to perform this action.";
    } else if (fetchError.status === 404) {
      message = "The requested resource was not found.";
    } else if (fetchError.status === 409) {
      message = data?.message || "A conflict occurred with an existing record.";
    } else if (fetchError.status === 422) {
      message = data?.message || "Validation failed. Please review the highlighted fields.";
    } else if (fetchError.status === 429) {
      message = "Rate limit exceeded. Please wait a moment and try again.";
    } else if (typeof fetchError.status === "number" && fetchError.status >= 500) {
      message = "Server error. Please contact system operations if the issue persists.";
    }

    return {
      status: fetchError.status,
      message,
      fieldErrors: data?.errors,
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
