const INTERNAL_ERROR_PATTERNS = [
  /qa unavailable after generation/i,
  /unexpected token [`'"]?/i,
  /is not valid json/i,
  /final qa guard rejected/i,
  /lighting consistency scored/i,
  /session scene consistency scored/i,
  /vehicle preservation scored/i,
  /model preservation scored/i,
  /color preservation scored/i,
  /customization preservation scored/i,
  /generation-sensitive part drifted/i,
  /critical visible vehicle part/i,
  /provider request id/i,
];

export function toUserFacingJobError(error: string | null | undefined) {
  const message = typeof error === "string" ? error.trim() : "";
  if (!message) return null;
  if (INTERNAL_ERROR_PATTERNS.some((pattern) => pattern.test(message))) {
    return "We couldn't finish this photo. Try again.";
  }
  return message;
}
