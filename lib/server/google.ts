import "server-only";

import { COUNTRY_CODE, GOOGLE_TIMEOUT_MS } from "@/lib/config";
import type {
  LatLng,
  Place,
  PlacesErrorCode,
  PlaceSuggestion,
} from "@/lib/types";

const AUTOCOMPLETE_URL =
  "https://places.googleapis.com/v1/places:autocomplete";
const GEOCODE_URL = "https://maps.googleapis.com/maps/api/geocode/json";

/** Address types that make a readable place name, most specific first. */
const NAME_TYPES = [
  "locality",
  "postal_town",
  "sublocality",
  "administrative_area_level_3",
  "administrative_area_level_2",
  "administrative_area_level_1",
];

export class PlacesError extends Error {
  constructor(readonly code: PlacesErrorCode) {
    super(code);
  }
}

function apiKey() {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) {
    console.error("GOOGLE_MAPS_API_KEY is not set");
    throw new PlacesError("unavailable");
  }
  return key;
}

/** Google's error text can quote the key, so strip it before logging. */
function redact(text: string) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  const safe = key ? text.replaceAll(key, "[key]") : text;
  return safe.replace(/AIza[\w-]+/g, "[key]");
}

/** Request URLs and headers are never logged, because they contain the key. */
function unavailable(service: string, reason: string | number, detail?: string) {
  const explanation = detail ? ` (${redact(detail)})` : "";
  console.error(`Google ${service} request failed: ${reason}${explanation}`);
  return new PlacesError("unavailable");
}

async function googleJson<T>(
  service: string,
  url: string | URL,
  init?: RequestInit,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(GOOGLE_TIMEOUT_MS),
    });
  } catch {
    throw unavailable(service, "network error or timeout");
  }
  if (!response.ok) throw unavailable(service, response.status);
  try {
    return (await response.json()) as T;
  } catch {
    throw unavailable(service, "invalid response");
  }
}

type AutocompleteResult = {
  suggestions?: {
    placePrediction?: {
      placeId: string;
      text: { text: string };
      structuredFormat?: {
        mainText?: { text: string };
        secondaryText?: { text: string };
      };
    };
  }[];
};

export async function autocompletePlaces(
  query: string,
): Promise<PlaceSuggestion[]> {
  const data = await googleJson<AutocompleteResult>(
    "autocomplete",
    AUTOCOMPLETE_URL,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey(),
      },
      body: JSON.stringify({
        input: query,
        includedRegionCodes: [COUNTRY_CODE.toLowerCase()],
        regionCode: COUNTRY_CODE.toLowerCase(),
        languageCode: "en",
      }),
    },
  );

  return (data.suggestions ?? []).flatMap(({ placePrediction }) => {
    if (!placePrediction) return [];
    const { placeId, text, structuredFormat } = placePrediction;
    return {
      placeId,
      main: structuredFormat?.mainText?.text ?? text.text,
      secondary: structuredFormat?.secondaryText?.text ?? "",
    };
  });
}

type GeocodeResult = {
  status: string;
  error_message?: string;
  results: {
    place_id: string;
    types: string[];
    address_components: {
      long_name: string;
      short_name: string;
      types: string[];
    }[];
  }[];
};

export async function reverseGeocode(coords: LatLng): Promise<Place> {
  const url = new URL(GEOCODE_URL);
  url.searchParams.set("latlng", `${coords.lat},${coords.lng}`);
  url.searchParams.set("language", "en");
  url.searchParams.set("key", apiKey());

  const data = await googleJson<GeocodeResult>("geocoding", url);
  if (data.status === "ZERO_RESULTS") throw new PlacesError("not_found");
  if (data.status !== "OK") {
    throw unavailable("geocoding", data.status, data.error_message);
  }

  const components = data.results.flatMap((r) => r.address_components);
  const country = components.find((c) => c.types.includes("country"));
  if (!country) throw new PlacesError("not_found");
  if (country.short_name !== COUNTRY_CODE) {
    throw new PlacesError("outside_sri_lanka");
  }

  for (const type of NAME_TYPES) {
    const name = components.find((c) => c.types.includes(type))?.long_name;
    if (!name) continue;
    const match = data.results.find(
      (r) =>
        r.types.includes(type) && r.address_components[0]?.long_name === name,
    );
    return { name, placeId: match?.place_id, coords };
  }
  throw new PlacesError("not_found");
}
