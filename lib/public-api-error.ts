/** Safe copy for UI — never dump Cloudflare/HTML bodies from a failed upstream. */
export function toPublicApiError(error: unknown, fallback: string) {
  const message =
    typeof error === "string"
      ? error.trim()
      : error instanceof Error
        ? error.message.trim()
        : "";
  if (!message) return fallback;
  if (
    /<\s*!doctype|<\s*html|cf-error-details|cf-browser-status|cloudflare/i.test(message) ||
    /error code 52[024]|connection timed out|web server is returning an unknown error/i.test(
      message
    )
  ) {
    return "Your database took too long to respond. Try again in a moment.";
  }
  if (message.length > 220) return fallback;
  return message;
}

export function isTransientSupabaseEdgeError(error: { message?: string; details?: string } | null) {
  const message = `${error?.message ?? ""} ${error?.details ?? ""}`.toLowerCase();
  return (
    message.includes("520") ||
    message.includes("522") ||
    message.includes("524") ||
    message.includes("timed out") ||
    message.includes("timeout") ||
    message.includes("web server is returning an unknown error") ||
    message.includes("cloudflare") ||
    message.includes("<html")
  );
}

export function sleepMs(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
