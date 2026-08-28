import "server-only";

import { NextResponse } from "next/server";
import { toPublicApiError } from "@/lib/public-api-error";

export type ToolFailureSource =
  | "auth"
  | "billing"
  | "clerk"
  | "supabase"
  | "fal"
  | "upload"
  | "network"
  | "timeout"
  | "unknown";

type ToolFailureShape = {
  message: string;
  code: string;
  source: ToolFailureSource;
};

function normalizeToolMessage(error: unknown) {
  if (error instanceof Error && error.message.trim()) return error.message.trim();
  if (typeof error === "string" && error.trim()) return error.trim();
  if (error && typeof error === "object") {
    const record = error as {
      message?: unknown;
      details?: unknown;
      error?: unknown;
    };
    const direct =
      typeof record.message === "string" && record.message.trim()
        ? record.message.trim()
        : typeof record.details === "string" && record.details.trim()
          ? record.details.trim()
          : typeof record.error === "string" && record.error.trim()
            ? record.error.trim()
            : "";
    if (direct) return direct;
  }
  return "";
}

export function createToolRequestId(scope = "tool") {
  return `${scope}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function classifyToolFailure(error: unknown, fallbackMessage = "Internal error"): ToolFailureShape {
  const raw = normalizeToolMessage(error) || fallbackMessage;
  const message = toPublicApiError(raw, fallbackMessage);
  const normalized = `${raw} ${message}`.toLowerCase();

  if (
    normalized.includes("unauthorized") ||
    normalized.includes("sign in") ||
    normalized.includes("not signed in") ||
    normalized.includes("session") ||
    normalized.includes("jwt")
  ) {
    return { message, code: "auth_unauthorized", source: "auth" };
  }

  if (normalized.includes("clerk")) {
    return { message, code: "clerk_failure", source: "clerk" };
  }

  if (
    normalized.includes("no photos remaining") ||
    normalized.includes("out of photos") ||
    normalized.includes("previous purchase is required") ||
    normalized.includes("photo balance") ||
    normalized.includes("credits")
  ) {
    return { message, code: "billing_access_blocked", source: "billing" };
  }

  if (
    normalized.includes("supabase") ||
    normalized.includes("postgres") ||
    normalized.includes("cloudflare") ||
    normalized.includes("row-level") ||
    normalized.includes("relation ") ||
    normalized.includes("column ") ||
    normalized.includes("failed to load sessions") ||
    normalized.includes("failed to load user access")
  ) {
    return { message, code: "supabase_failure", source: "supabase" };
  }

  if (normalized.includes("upload")) {
    return { message, code: "upload_failure", source: "upload" };
  }

  if (normalized.includes("timed out") || normalized.includes("timeout")) {
    return { message, code: "request_timeout", source: "timeout" };
  }

  if (
    normalized.includes("fal") ||
    normalized.includes("provider") ||
    normalized.includes("downstream service unavailable") ||
    normalized.includes("failed to read edit status") ||
    normalized.includes("error validating the input")
  ) {
    return { message, code: "fal_failure", source: "fal" };
  }

  if (
    normalized.includes("fetch") ||
    normalized.includes("network") ||
    normalized.includes("socket") ||
    normalized.includes("dns")
  ) {
    return { message, code: "network_failure", source: "network" };
  }

  return { message, code: "unknown_failure", source: "unknown" };
}

export function logToolEvent(scope: string, event: string, details: Record<string, unknown> = {}) {
  console.info("[tool-observability]", {
    scope,
    event,
    ...details,
  });
}

export function logToolFailure(
  scope: string,
  event: string,
  error: unknown,
  details: Record<string, unknown> = {}
) {
  const classified = classifyToolFailure(error);
  console.error("[tool-observability]", {
    scope,
    event,
    source: classified.source,
    code: classified.code,
    message: classified.message,
    ...details,
  });
  return classified;
}

export function toolErrorResponse(options: {
  scope: string;
  requestId: string;
  error: unknown;
  status?: number;
  fallbackMessage?: string;
  extra?: Record<string, unknown>;
}) {
  const classified = logToolFailure(
    options.scope,
    "request_failed",
    options.error,
    { requestId: options.requestId, ...(options.extra ?? {}) }
  );

  return NextResponse.json(
    {
      error: classified.message,
      code: classified.code,
      source: classified.source,
      requestId: options.requestId,
    },
    { status: options.status ?? 500 }
  );
}
