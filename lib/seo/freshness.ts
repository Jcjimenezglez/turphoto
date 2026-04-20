export function normalizeSeoDate(date: string) {
  if (!date) return "";
  return date.length === 10 ? `${date}T00:00:00.000Z` : date;
}

export function formatSeoDate(date: string) {
  const normalized = normalizeSeoDate(date);
  if (!normalized) return "";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(normalized));
}

export function addDateModifiedToStructuredData(
  data: Record<string, unknown>[],
  lastUpdated?: string
) {
  if (!lastUpdated) return data;

  const normalized = normalizeSeoDate(lastUpdated);
  return data.map((item) =>
    item.dateModified ? item : { ...item, dateModified: normalized }
  );
}
