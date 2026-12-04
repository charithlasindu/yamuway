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

export interface TripRequest {
  startLocation: string;
  /** Empty string means "suggest a round trip". */
  destination: string;
  days: number;
  transport: TransportMode;
  interests: Interest[];
  groupSize: number;
  budget: BudgetTier;
}
