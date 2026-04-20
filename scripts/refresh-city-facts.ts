import fs from "node:fs/promises";
import path from "node:path";
import { getPublicCityPages } from "@/lib/locations/public-pages";

type GeoResult = {
  latitude: number;
  longitude: number;
  timezone: string;
  population?: number;
  name: string;
  admin1?: string;
  country_code?: string;
};

type ArchiveResponse = {
  daily?: {
    time?: string[];
    sunshine_duration?: number[];
    precipitation_sum?: number[];
  };
};

const ANALYSIS_YEAR = new Date().getUTCFullYear() - 1;
const OUTPUT_DIR = path.join(process.cwd(), "data", "cities");

function monthLabel(monthIndex: number) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(ANALYSIS_YEAR, monthIndex, 1)));
}

function countryCode(countrySlug: string) {
  return countrySlug === "canada" ? "CA" : "US";
}

function slugPath(countrySlug: string, citySlug: string) {
  return path.join(OUTPUT_DIR, `${countrySlug}--${citySlug}.json`);
}

async function fetchJson<T>(url: string) {
  const response = await fetch(url, {
    headers: { "User-Agent": "shoturo-city-facts-refresh/1.0" },
  });
  if (!response.ok) {
    throw new Error(`Request failed (${response.status}) for ${url}`);
  }
  return (await response.json()) as T;
}

function pickBestGeoResult(results: GeoResult[], cityName: string, stateName: string) {
  const normalizedCity = cityName.toLowerCase();
  const normalizedState = stateName.toLowerCase();

  return (
    results.find(
      (result) =>
        result.name.toLowerCase() === normalizedCity &&
        (result.admin1?.toLowerCase() ?? "") === normalizedState
    ) ??
    results.find((result) => result.name.toLowerCase() === normalizedCity) ??
    results[0] ??
    null
  );
}

function buildWeatherSummary(archive: ArchiveResponse) {
  const time = archive.daily?.time ?? [];
  const sunshine = archive.daily?.sunshine_duration ?? [];
  const precipitation = archive.daily?.precipitation_sum ?? [];
  if (!time.length || time.length !== sunshine.length || time.length !== precipitation.length) {
    return null;
  }

  const totals = Array.from({ length: 12 }, () => ({ sunshineSeconds: 0, days: 0, dryDays: 0 }));

  time.forEach((day, index) => {
    const parsed = new Date(`${day}T00:00:00.000Z`);
    const month = parsed.getUTCMonth();
    totals[month].sunshineSeconds += Math.max(0, sunshine[index] ?? 0);
    totals[month].days += 1;
    if ((precipitation[index] ?? 0) < 1) totals[month].dryDays += 1;
  });

  const avgSunHoursByMonth = totals.map((entry) =>
    Number(((entry.sunshineSeconds / 3600) / Math.max(entry.days, 1)).toFixed(1))
  );
  const avgDryDaysByMonth = totals.map((entry) => Number(entry.dryDays.toFixed(0)));

  const rankedMonths = totals
    .map((entry, monthIndex) => ({
      monthIndex,
      score: (entry.sunshineSeconds / Math.max(entry.days, 1)) / 3600 + entry.dryDays * 0.08,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .sort((a, b) => a.monthIndex - b.monthIndex);

  return {
    bestPhotoMonths: rankedMonths.map((entry) => monthLabel(entry.monthIndex)),
    avgSunHoursByMonth,
    avgDryDaysByMonth,
  };
}

async function refreshCityFacts() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  const cities = getPublicCityPages();
  const fetchedAt = new Date().toISOString();

  for (const city of cities) {
    const geoUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
    geoUrl.searchParams.set("name", city.name);
    geoUrl.searchParams.set("count", "10");
    geoUrl.searchParams.set("language", "en");
    geoUrl.searchParams.set("format", "json");
    geoUrl.searchParams.set("countryCode", countryCode(city.countrySlug));

    try {
      const geoResponse = await fetchJson<{ results?: GeoResult[] }>(geoUrl.toString());
      const geo = pickBestGeoResult(geoResponse.results ?? [], city.name, city.stateName);
      if (!geo) {
        console.warn(`No geocoding match for ${city.name}, ${city.stateName}`);
        continue;
      }

      const archiveUrl = new URL("https://archive-api.open-meteo.com/v1/archive");
      archiveUrl.searchParams.set("latitude", String(geo.latitude));
      archiveUrl.searchParams.set("longitude", String(geo.longitude));
      archiveUrl.searchParams.set("start_date", `${ANALYSIS_YEAR}-01-01`);
      archiveUrl.searchParams.set("end_date", `${ANALYSIS_YEAR}-12-31`);
      archiveUrl.searchParams.set("daily", "sunshine_duration,precipitation_sum");
      archiveUrl.searchParams.set("timezone", "GMT");

      const archive = await fetchJson<ArchiveResponse>(archiveUrl.toString());
      const weather = buildWeatherSummary(archive);

      const filePath = slugPath(city.countrySlug, city.slug);
      await fs.writeFile(
        filePath,
        JSON.stringify(
          {
            citySlug: city.slug,
            countrySlug: city.countrySlug,
            cityName: city.name,
            stateName: city.stateName,
            geo: { lat: geo.latitude, lon: geo.longitude },
            timezone: geo.timezone,
            population: geo.population,
            weather: weather
              ? {
                  ...weather,
                  analysisYear: ANALYSIS_YEAR,
                  fetchedAt,
                  source: "open-meteo",
                }
              : undefined,
            lastUpdated: fetchedAt.slice(0, 10),
          },
          null,
          2
        )
      );

      console.log(`Saved ${path.basename(filePath)}`);
    } catch (error) {
      console.warn(
        `Failed to refresh city facts for ${city.countrySlug}/${city.slug}: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }
}

refreshCityFacts().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
