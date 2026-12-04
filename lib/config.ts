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

export const DEFAULT_TRIP: TripRequest = {
  startLocation: "",
  destination: "",
  days: 1,
  transport: "car",
  interests: [],
  groupSize: 2,
  budget: "medium",
};
