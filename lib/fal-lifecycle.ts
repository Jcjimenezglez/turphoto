const DAYS_TO_SECONDS = 24 * 60 * 60;

export const FAL_MEDIA_RETENTION_DAYS = 7;
export const FAL_MEDIA_RETENTION_SECONDS = FAL_MEDIA_RETENTION_DAYS * DAYS_TO_SECONDS;

export function getFalMediaLifecycle() {
  return {
    expiresIn: FAL_MEDIA_RETENTION_SECONDS,
  };
}

export function getFalRequestHeaders(options?: { includeMediaLifecycle?: boolean }) {
  const headers: Record<string, string> = {
    "X-Fal-Store-IO": "0",
  };

  if (options?.includeMediaLifecycle) {
    headers["X-Fal-Object-Lifecycle-Preference"] = JSON.stringify({
      expiration_duration_seconds: FAL_MEDIA_RETENTION_SECONDS,
    });
  }

  return headers;
}
