const INTERNAL_ERROR_PATTERNS = [
  /completed provider output failed vehicle match checks/i,
  /qa unavailable after generation/i,
  /typeerror:\s*fetch failed/i,
  /network failure/i,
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
  if (/^<?none>?$/i.test(message) || /^null$/i.test(message)) {
    return null;
  }
  if (/completed provider output failed vehicle match checks/i.test(message)) {
    return "This edit finished, but we rejected it because the car no longer matched the upload closely enough. Try again.";
  }
  if (/downstream service unavailable|service unavailable|internal error/i.test(message)) {
    return "Image generation failed before it finished. Try again.";
  }
  if (INTERNAL_ERROR_PATTERNS.some((pattern) => pattern.test(message))) {
    return "We couldn't finish this photo. Try again.";
  }
  return message;
}
