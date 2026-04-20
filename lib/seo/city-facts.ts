import fs from "node:fs";
import path from "node:path";

export type CityFacts = {
  citySlug: string;
  countrySlug: string;
  cityName: string;
  stateName: string;
  geo: { lat: number; lon: number };
  timezone: string;
  population?: number;
  weather?: {
    bestPhotoMonths: string[];
    avgSunHoursByMonth: number[];
    avgDryDaysByMonth: number[];
    analysisYear: number;
    fetchedAt: string;
    source: "open-meteo";
  };
  ownStats?: {
    photosGenerated12mo: number;
    topVehicleType: string;
  };
  lastUpdated: string;
};

const CITY_FACTS_DIR = path.join(process.cwd(), "data", "cities");

export function getCityFactsPath(countrySlug: string, citySlug: string) {
  return path.join(CITY_FACTS_DIR, `${countrySlug}--${citySlug}.json`);
}

export function getCityFacts(countrySlug: string, citySlug: string): CityFacts | null {
  const filePath = getCityFactsPath(countrySlug, citySlug);
  if (!fs.existsSync(filePath)) return null;

  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as CityFacts;
  } catch {
    return null;
  }
}

export function listCityFactsFiles() {
  if (!fs.existsSync(CITY_FACTS_DIR)) return [];
  return fs.readdirSync(CITY_FACTS_DIR).filter((file) => file.endsWith(".json"));
}

export function describeBestPhotoWindow(cityFacts: CityFacts | null) {
  if (!cityFacts?.weather?.bestPhotoMonths?.length) return null;
  return cityFacts.weather.bestPhotoMonths.join(", ");
}
