import type { BudgetTier, Interest, TransportMode } from "./types";

/** All UI text lives here so it can be translated to Sinhala/Tamil later. */
export const strings = {
  appName: "Yamuway",
  tagline: "Let's go, Sri Lanka.",
  metaDescription: "Plan your trip around Sri Lanka, day by day.",
  form: {
    heading: "Plan your trip",
    startLabel: "Start location",
    startPlaceholder: "e.g. Galle",
    startError: "Enter where your trip starts.",
    destinationLabel: "Destination / area",
    destinationPlaceholder: "e.g. Jaffna",
    destinationHint: "Optional. Leave empty for a round trip.",
    daysLabel: "Number of days",
    groupLabel: "Group size",
    transportLabel: "Transport mode",
    interestsLabel: "Interests",
    interestsHint: "Optional. Pick any that you like.",
    budgetLabel: "Budget",
    decrease: "Decrease",
    increase: "Increase",
    submit: "Plan my trip",
  },
  places: {
    searching: "Searching…",
    noResults: "No places found. You can keep what you typed.",
    searchError: "Suggestions are not available. You can keep typing.",
  },
  location: {
    button: "Use my current location",
    locating: "Finding you…",
    denied:
      "Location access is blocked. Allow it in your browser settings and try again, or type your start location.",
    unavailable: "We couldn't find your location. Type your start location.",
    timeout: "Finding your location took too long. Try again, or type it.",
    unsupported:
      "This browser can't share your location here. Type your start location.",
    outsideSriLanka:
      "You seem to be outside Sri Lanka. Type a start location in Sri Lanka.",
    lookupFailed:
      "We couldn't name your location. Try again, or type your start location.",
  },
  summary: {
    heading: "Your trip details",
    note: "Route planning is not built yet. This is what you entered.",
    roundTrip: "Round trip (suggested)",
    noInterests: "No preference",
    rawData: "Show raw data",
    edit: "Edit trip",
  },
  transport: {
    bike: "Bike",
    car: "Car",
    van: "Van",
    private_bus: "Private bus",
    public_bus: "Public bus",
  } satisfies Record<TransportMode, string>,
  interests: {
    nature: "Nature",
    beaches: "Beaches",
    temples_history: "Temples / history",
    waterfalls: "Waterfalls",
    wildlife: "Wildlife",
    hiking: "Hiking",
    food: "Food",
  } satisfies Record<Interest, string>,
  budget: {
    low: "Low",
    medium: "Medium",
    high: "High",
  } satisfies Record<BudgetTier, string>,
};
