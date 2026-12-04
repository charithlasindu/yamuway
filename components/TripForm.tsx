"use client";

import { useRef, useState, type FormEvent } from "react";
import { DAY_LIMITS, GROUP_SIZE_LIMITS } from "@/lib/config";
import { strings } from "@/lib/strings";
import type { Interest, Place, TripRequest } from "@/lib/types";
import CurrentLocationButton from "./CurrentLocationButton";
import NumberStepper from "./NumberStepper";
import OptionGroup from "./OptionGroup";
import PlaceInput from "./PlaceInput";

type Props = {
  initialTrip: TripRequest;
  onSubmit: (trip: TripRequest) => void;
};

export default function TripForm({ initialTrip, onSubmit }: Props) {
  const [trip, setTrip] = useState(initialTrip);
  const [startMissing, setStartMissing] = useState(false);
  const startRef = useRef<HTMLInputElement>(null);
  const text = strings.form;

  function update<K extends keyof TripRequest>(key: K, value: TripRequest[K]) {
    setTrip((current) => ({ ...current, [key]: value }));
  }

  function setStart(place: Place) {
    update("startLocation", place);
    setStartMissing(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const startName = trip.startLocation.name.trim();
    if (!startName) {
      setStartMissing(true);
      startRef.current?.focus();
      return;
    }
    onSubmit({
      ...trip,
      startLocation: { ...trip.startLocation, name: startName },
      destination: {
        ...trip.destination,
        name: trip.destination.name.trim(),
      },
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <h1 className="text-xl font-bold">{text.heading}</h1>

      <div>
        <PlaceInput
          ref={startRef}
          id="start"
          label={text.startLabel}
          placeholder={text.startPlaceholder}
          required
          value={trip.startLocation}
          error={startMissing ? text.startError : undefined}
          onChange={setStart}
        />
        <CurrentLocationButton value={trip.startLocation} onLocated={setStart} />
      </div>

      <PlaceInput
        id="destination"
        label={text.destinationLabel}
        placeholder={text.destinationPlaceholder}
        hint={text.destinationHint}
        value={trip.destination}
        onChange={(destination) => update("destination", destination)}
      />

      <div className="flex flex-wrap gap-x-10 gap-y-6">
        <NumberStepper
          label={text.daysLabel}
          value={trip.days}
          {...DAY_LIMITS}
          onChange={(days) => update("days", days)}
        />
        <NumberStepper
          label={text.groupLabel}
          value={trip.groupSize}
          {...GROUP_SIZE_LIMITS}
          onChange={(groupSize) => update("groupSize", groupSize)}
        />
      </div>

      <OptionGroup
        legend={text.transportLabel}
        name="transport"
        options={strings.transport}
        value={trip.transport}
        onChange={(transport) => update("transport", transport)}
      />

      <OptionGroup<Interest>
        multiple
        legend={text.interestsLabel}
        hint={text.interestsHint}
        name="interests"
        options={strings.interests}
        value={trip.interests}
        onChange={(interests) => update("interests", interests)}
      />

      <OptionGroup
        legend={text.budgetLabel}
        name="budget"
        options={strings.budget}
        value={trip.budget}
        onChange={(budget) => update("budget", budget)}
      />

      <button
        type="submit"
        className="min-h-12 w-full rounded-xl bg-brand text-lg font-semibold text-white"
      >
        {text.submit}
      </button>
    </form>
  );
}
