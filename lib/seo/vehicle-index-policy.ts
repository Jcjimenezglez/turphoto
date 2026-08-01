/**
 * Vehicle guide index policy — hub + top 15 models only.
 */

const INDEXABLE_VEHICLE_PATHS = new Set<string>([
  "/cars",
  "/cars/tesla/model-3",
  "/cars/tesla/model-y",
  "/cars/ford/f-150",
  "/cars/toyota/camry",
  "/cars/toyota/rav4",
  "/cars/honda/civic",
  "/cars/honda/cr-v",
  "/cars/chevrolet/silverado",
  "/cars/bmw/3-series",
  "/cars/jeep/wrangler",
  "/cars/porsche/911",
  "/cars/mercedes-benz/c-class",
  "/cars/nissan/altima",
  "/cars/subaru/outback",
]);

export function isVehiclePathIndexable(path: string): boolean {
  return INDEXABLE_VEHICLE_PATHS.has(path);
}

export function getIndexableVehiclePaths(): string[] {
  return [...INDEXABLE_VEHICLE_PATHS];
}
