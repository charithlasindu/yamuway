import type { TransportMode, TripRequest } from "./types";

export const DAY_LIMITS = { min: 1, max: 7 } as const;

export const GROUP_SIZE_LIMITS = { min: 1, max: 20 } as const;

/** Guidance for the planner: max comfortable travel per day, in km. */
export const MAX_KM_PER_DAY: Record<TransportMode, number> = {
  bike: 150,
  car: 250,
  van: 250,
  private_bus: 200,
  public_bus: 120,
};

/** ISO country code used to limit place search and location lookup. */
export const COUNTRY_CODE = "LK";

export const PLACE_SEARCH = {
  minChars: 3,
  maxChars: 100,
  debounceMs: 300,
  /** Server-side cache of successful searches, to save requests and credits. */
  cacheTtlMs: 60 * 60 * 1000,
  cacheMaxEntries: 500,
} as const;

export const GEOLOCATION_OPTIONS = {
  enableHighAccuracy: false,
  timeout: 15_000,
  maximumAge: 60_000,
} as const;

/** Per attempt; a failed connection is retried once. */
export const GEOAPIFY_TIMEOUT_MS = 12_000;

export const DEFAULT_TRIP: TripRequest = {
  startLocation: { name: "" },
  destination: { name: "" },
  days: 1,
  transport: "car",
  interests: [],
  groupSize: 2,
  budget: "medium",
};
