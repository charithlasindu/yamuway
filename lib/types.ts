export type TransportMode =
  | "bike"
  | "car"
  | "van"
  | "private_bus"
  | "public_bus";

export type Interest =
  | "nature"
  | "beaches"
  | "temples_history"
  | "waterfalls"
  | "wildlife"
  | "hiking"
  | "food";

export type BudgetTier = "low" | "medium" | "high";

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Place {
  /** What the user sees. May be free text with no autocomplete match. */
  name: string;
  /** Set when picked from autocomplete; cleared when the text is edited. */
  placeId?: string;
  /** Set when taken from the device's location. */
  coords?: LatLng;
}

export interface PlaceSuggestion {
  placeId: string;
  main: string;
  secondary: string;
}

export type PlacesErrorCode =
  | "bad_request"
  | "not_found"
  | "outside_sri_lanka"
  | "unavailable";

export type AutocompleteResponse = { suggestions: PlaceSuggestion[] };

export type ReverseGeocodeResponse = { place: Place };

export type PlacesErrorResponse = { error: PlacesErrorCode };

export interface TripRequest {
  startLocation: Place;
  /** An empty name means "suggest a round trip". */
  destination: Place;
  days: number;
  transport: TransportMode;
  interests: Interest[];
  groupSize: number;
  budget: BudgetTier;
}
