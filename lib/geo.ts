import "server-only";

import {
  COUNTRY_CODE,
  GEOAPIFY_TIMEOUT_MS,
  PLACE_SEARCH,
} from "@/lib/config";
import type {
  LatLng,
  Place,
  PlacesErrorCode,
  PlaceSuggestion,
} from "@/lib/types";

/** All map/geo provider calls live in this module. Server-side only. */

const BASE_URL = "https://api.geoapify.com/v1/geocode";

/** Address fields that make a readable place name, most specific first. */
const NAME_FIELDS = [
  "city",
  "town",
  "village",
  "suburb",
  "county",
  "state",
] as const;

export class PlacesError extends Error {
  constructor(readonly code: PlacesErrorCode) {
    super(code);
  }
}

function apiKey() {
  const key = process.env.GEOAPIFY_API_KEY;
  if (!key) {
    console.error("GEOAPIFY_API_KEY is not set");
    throw new PlacesError("unavailable");
  }
  return key;
}

/** The key travels in the query string, so strip it from anything logged. */
function redact(text: string) {
  const key = process.env.GEOAPIFY_API_KEY;
  return key ? text.replaceAll(key, "[key]") : text;
}

/** Why fetch threw, e.g. "TimeoutError" or "TypeError ENOTFOUND". */
function reason(error: unknown) {
  if (!(error instanceof Error)) return "unknown error";
  const cause = error.cause as { code?: unknown } | undefined;
  return typeof cause?.code === "string"
    ? `${error.name} ${cause.code}`
    : error.name;
}

/** Request URLs are never logged, because they contain the key. */
function unavailable(service: string, failure: string | number, detail?: string) {
  const explanation = detail ? ` (${redact(detail)})` : "";
  console.error(`Geoapify ${service} request failed: ${failure}${explanation}`);
  return new PlacesError("unavailable");
}

async function geoapifyJson<T>(
  service: string,
  path: string,
  params: Record<string, string>,
): Promise<T> {
  const url = new URL(`${BASE_URL}/${path}`);
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }
  url.searchParams.set("apiKey", apiKey());

  const request = () =>
    fetch(url, { signal: AbortSignal.timeout(GEOAPIFY_TIMEOUT_MS) });

  let response: Response;
  try {
    // One retry for a dropped or slow connection. HTTP errors are not retried.
    response = await request().catch((error: unknown) => {
      console.warn(`Geoapify ${service} retrying: ${redact(reason(error))}`);
      return request();
    });
  } catch (error) {
    throw unavailable(service, "network error or timeout", reason(error));
  }
  if (!response.ok) {
    const body: { message?: unknown } | null = await response
      .json()
      .catch(() => null);
    const message = typeof body?.message === "string" ? body.message : undefined;
    throw unavailable(service, response.status, message);
  }
  try {
    return (await response.json()) as T;
  } catch {
    throw unavailable(service, "invalid response");
  }
}

type GeoapifyProperties = {
  place_id?: string;
  name?: string;
  formatted?: string;
  address_line1?: string;
  address_line2?: string;
  country_code?: string;
  city?: string;
  town?: string;
  village?: string;
  suburb?: string;
  county?: string;
  state?: string;
};

type GeoapifyResult = { features?: { properties: GeoapifyProperties }[] };

const searchCache = new Map<
  string,
  { expires: number; suggestions: PlaceSuggestion[] }
>();

export async function autocompletePlaces(
  query: string,
): Promise<PlaceSuggestion[]> {
  const cacheKey = query.toLowerCase();
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expires > Date.now()) return cached.suggestions;

  // https://api.geoapify.com/v1/geocode/autocomplete
  const data = await geoapifyJson<{ results?: GeoapifyProperties[] }>(
    "autocomplete",
    "autocomplete",
    {
      text: query,
      filter: `countrycode:${COUNTRY_CODE.toLowerCase()}`,
      format: "json",
      lang: "en",
      limit: "5",
    },
  );
  if (!Array.isArray(data.results)) {
    throw unavailable("autocomplete", "unexpected response");
  }

  const suggestions = data.results.flatMap((result) => {
    const main = result.name ?? result.address_line1;
    if (!result.place_id || !main) return [];
    return {
      placeId: result.place_id,
      main,
      secondary: result.address_line2 ?? "",
    };
  });

  // Maps keep insertion order, so the first key is the oldest entry.
  if (searchCache.size >= PLACE_SEARCH.cacheMaxEntries) {
    searchCache.delete(searchCache.keys().next().value!);
  }
  searchCache.set(cacheKey, {
    expires: Date.now() + PLACE_SEARCH.cacheTtlMs,
    suggestions,
  });
  return suggestions;
}

export async function reverseGeocode(coords: LatLng): Promise<Place> {
  const data = await geoapifyJson<GeoapifyResult>("reverse geocoding", "reverse", {
    lat: String(coords.lat),
    lon: String(coords.lng),
    lang: "en",
  });

  const properties = data.features?.[0]?.properties;
  if (!properties) {
    console.warn("Geoapify reverse geocoding returned no result");
    throw new PlacesError("not_found");
  }
  if (properties.country_code?.toUpperCase() !== COUNTRY_CODE) {
    throw new PlacesError("outside_sri_lanka");
  }

  for (const field of NAME_FIELDS) {
    const name = properties[field];
    if (name) return { name, placeId: properties.place_id, coords };
  }
  console.warn("Geoapify reverse geocoding result has no usable place name");
  throw new PlacesError("not_found");
}
