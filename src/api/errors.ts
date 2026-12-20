import { isAxiosError, isCancel } from "axios";
import type { TAppError } from "@types";
import type { ApiErrorBody, ApiErrorCode } from "./contracts";

export type NormalizedApiError = {
  /** HTTP status, or `null` for network/timeout/cancel/unknown errors. */
  status: number | null;
  code:
    | ApiErrorCode
    | "NETWORK_ERROR"
    | "TIMEOUT"
    | "CANCELED"
    | "INVALID_RESPONSE"
    | "MOCK_API_UNAVAILABLE"
    | "UNKNOWN";
  /** Always a human-readable string, safe to render. */
  message: string;
  details?: Record<string, string>;
};

const isApiErrorBody = (data: unknown): data is ApiErrorBody => {
  if (typeof data !== "object" || data === null || !("error" in data)) return false;
  const error = (data as { error: unknown }).error;
  return (
    typeof error === "object" &&
    error !== null &&
    typeof (error as { message?: unknown }).message === "string" &&
    typeof (error as { code?: unknown }).code === "string"
  );
};

const FALLBACK_MESSAGES: Record<number, string> = {
  400: "The request was invalid.",
  401: "Please log in to continue.",
  403: "You do not have access to this resource.",
  404: "The requested resource was not found.",
  500: "Something went wrong on our side. Please try again.",
};

/** Converts anything thrown by the API layer into one predictable shape. */
export const normalizeApiError = (error: unknown): NormalizedApiError => {
  if (isCancel(error)) {
    return { status: null, code: "CANCELED", message: "The request was canceled." };
  }

  if (isAxiosError(error)) {
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return { status: null, code: "TIMEOUT", message: "The request timed out. Please try again." };
    }

    if (error.code === "ERR_MOCK_UNAVAILABLE") {
      return {
        status: null,
        code: "MOCK_API_UNAVAILABLE",
        message: "The demo API could not start in this browser.",
      };
    }

    if (error.code === "ERR_INVALID_RESPONSE") {
      return {
        status: error.response?.status ?? null,
        code: "INVALID_RESPONSE",
        message: "The demo API is not available. Please reload the page.",
      };
    }

    const response = error.response;
    if (!response) {
      return {
        status: null,
        code: "NETWORK_ERROR",
        message: "Network error. Please check your connection and try again.",
      };
    }

    if (isApiErrorBody(response.data)) {
      const { code, message, details } = response.data.error;
      return { status: response.status, code, message, details };
    }

    return {
      status: response.status,
      code: "UNKNOWN",
      message:
        FALLBACK_MESSAGES[response.status] ??
        (response.status >= 500 ? FALLBACK_MESSAGES[500] : "Unexpected error."),
    };
  }

  return { status: null, code: "UNKNOWN", message: "An unexpected error occurred." };
};

/** Convenience for thunks that store a plain error message. */
export const toErrorMessage = (error: unknown) => normalizeApiError(error).message;

/** Serializable error for Redux state; the UI translates it by `code`. */
export const toAppError = (error: unknown): TAppError => {
  const { code, message } = normalizeApiError(error);
  return { code, message };
};
