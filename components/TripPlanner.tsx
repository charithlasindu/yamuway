"use client";

import { useState } from "react";
import { DEFAULT_TRIP } from "@/lib/config";
import type { TripRequest } from "@/lib/types";
import TripForm from "./TripForm";
import TripSummary from "./TripSummary";

export default function TripPlanner() {
  const [trip, setTrip] = useState<TripRequest>(DEFAULT_TRIP);
  const [submitted, setSubmitted] = useState(false);

  function showSummary(next: TripRequest) {
    setTrip(next);
    setSubmitted(true);
    window.scrollTo(0, 0);
  }

  function showForm() {
    setSubmitted(false);
    window.scrollTo(0, 0);
  }

  return submitted ? (
    <TripSummary trip={trip} onEdit={showForm} />
  ) : (
    <TripForm initialTrip={trip} onSubmit={showSummary} />
  );
}
