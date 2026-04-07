export type CuratedLocationSpot = {
  name: string;
  slug: string;
};

export type CuratedLocationNeighborhood = {
  name: string;
  slug: string;
  spots: CuratedLocationSpot[];
};

export type CuratedLocationCity = {
  countrySlug: "usa" | "canada";
  countryName: "USA" | "Canada";
  stateSlug: string;
  stateName: string;
  slug: string;
  name: string;
  neighborhoods: CuratedLocationNeighborhood[];
};

export function spot(name: string, slug: string): CuratedLocationSpot {
  return { name, slug };
}

export function neighborhood(
  name: string,
  slug: string,
  spots: CuratedLocationSpot[]
): CuratedLocationNeighborhood {
  return { name, slug, spots };
}

export function city(
  countrySlug: "usa" | "canada",
  countryName: "USA" | "Canada",
  stateSlug: string,
  stateName: string,
  slug: string,
  name: string,
  neighborhoods: CuratedLocationNeighborhood[]
): CuratedLocationCity {
  return { countrySlug, countryName, stateSlug, stateName, slug, name, neighborhoods };
}
