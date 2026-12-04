"use client";

import { useEffect, useRef, useState } from "react";
import { GEOLOCATION_OPTIONS } from "@/lib/config";
import { lookUpPlace, PlacesRequestError } from "@/lib/placesClient";
import { strings } from "@/lib/strings";
import type { Place } from "@/lib/types";

type Props = {
  /** Current start location, so a slow lookup never overwrites newer typing. */
  value: Place;
  onLocated: (place: Place) => void;
};

function getPosition() {
  return new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      resolve,
      reject,
      GEOLOCATION_OPTIONS,
    );
  });
}

function errorMessage(error: unknown) {
  const text = strings.location;
  if (error instanceof PlacesRequestError) {
    return error.code === "outside_sri_lanka"
      ? text.outsideSriLanka
      : text.lookupFailed;
  }
  // GeolocationPositionError codes: 1 denied, 2 unavailable, 3 timeout.
  const code = (error as Partial<GeolocationPositionError>).code;
  if (code === 1) return text.denied;
  if (code === 2) return text.unavailable;
  if (code === 3) return text.timeout;
  return text.lookupFailed;
}

export default function CurrentLocationButton({ value, onLocated }: Props) {
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const latest = useRef(value);

  useEffect(() => {
    latest.current = value;
  }, [value]);

  async function locate() {
    setError("");
    // Browsers only share location on HTTPS or localhost.
    if (!window.isSecureContext || !navigator.geolocation) {
      setError(strings.location.unsupported);
      return;
    }
    setLocating(true);
    const before = latest.current;
    try {
      const { coords } = await getPosition();
      const place = await lookUpPlace({
        lat: coords.latitude,
        lng: coords.longitude,
      });
      if (latest.current === before) onLocated(place);
    } catch (caught) {
      if (latest.current === before) setError(errorMessage(caught));
    } finally {
      setLocating(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={locate}
        disabled={locating}
        className="mt-2 min-h-11 rounded-full border border-brand px-4 font-semibold text-brand disabled:opacity-60"
      >
        {locating ? strings.location.locating : strings.location.button}
      </button>
      <p role="alert" className={error ? "mt-1 text-sm text-danger" : ""}>
        {error}
      </p>
    </div>
  );
}
