import type {
  AutocompleteResponse,
  LatLng,
  PlacesErrorCode,
  PlacesErrorResponse,
  ReverseGeocodeResponse,
} from "./types";

/** Browser-side calls to our own API routes. */

export class PlacesRequestError extends Error {
  constructor(readonly code: PlacesErrorCode) {
    super(code);
  }
}

async function post<T>(
  path: string,
  body: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok) {
    const data: Partial<PlacesErrorResponse> = await response
      .json()
      .catch(() => ({}));
    throw new PlacesRequestError(data.error ?? "unavailable");
  }
  return response.json();
}

export async function searchPlaces(query: string, signal: AbortSignal) {
  const data = await post<AutocompleteResponse>(
    "/api/places/autocomplete",
    { query },
    signal,
  );
  return data.suggestions;
}

export async function lookUpPlace(coords: LatLng) {
  const data = await post<ReverseGeocodeResponse>(
    "/api/places/reverse-geocode",
    coords,
  );
  return data.place;
}
