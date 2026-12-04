"use client";

import { useRef, useState, type FormEvent } from "react";
import { DAY_LIMITS, GROUP_SIZE_LIMITS } from "@/lib/config";
import { strings } from "@/lib/strings";
import type { Interest, TripRequest } from "@/lib/types";
import NumberStepper from "./NumberStepper";
import OptionGroup from "./OptionGroup";

type Props = {
  initialTrip: TripRequest;
  onSubmit: (trip: TripRequest) => void;
};

const inputClass =
  "mt-2 min-h-12 w-full rounded-xl border border-line bg-white px-4 text-base aria-invalid:border-danger";

export default function TripForm({ initialTrip, onSubmit }: Props) {
  const [trip, setTrip] = useState(initialTrip);
  const [startMissing, setStartMissing] = useState(false);
  const startRef = useRef<HTMLInputElement>(null);
  const text = strings.form;

  function update<K extends keyof TripRequest>(key: K, value: TripRequest[K]) {
    setTrip((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const startLocation = trip.startLocation.trim();
    if (!startLocation) {
      setStartMissing(true);
      startRef.current?.focus();
      return;
    }
    onSubmit({ ...trip, startLocation, destination: trip.destination.trim() });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <h1 className="text-xl font-bold">{text.heading}</h1>

      <div>
        <label htmlFor="start" className="font-semibold">
          {text.startLabel}
        </label>
        <input
          ref={startRef}
          id="start"
          type="text"
          required
          value={trip.startLocation}
          placeholder={text.startPlaceholder}
          aria-invalid={startMissing}
          aria-describedby={startMissing ? "start-error" : undefined}
          onChange={(event) => {
            update("startLocation", event.target.value);
            setStartMissing(false);
          }}
          className={inputClass}
        />
        {startMissing && (
          <p id="start-error" role="alert" className="mt-1 text-sm text-danger">
            {text.startError}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="destination" className="font-semibold">
          {text.destinationLabel}
        </label>
        <input
          id="destination"
          type="text"
          value={trip.destination}
          placeholder={text.destinationPlaceholder}
          aria-describedby="destination-hint"
          onChange={(event) => update("destination", event.target.value)}
          className={inputClass}
        />
        <p id="destination-hint" className="mt-1 text-sm text-muted">
          {text.destinationHint}
        </p>
      </div>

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
