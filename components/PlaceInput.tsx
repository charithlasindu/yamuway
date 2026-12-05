"use client";

import { useState, type KeyboardEvent, type Ref } from "react";
import { PLACE_SEARCH } from "@/lib/config";
import { strings } from "@/lib/strings";
import type { Place, PlaceSuggestion } from "@/lib/types";
import { usePlaceSearch } from "./usePlaceSearch";

type Props = {
  ref?: Ref<HTMLInputElement>;
  id: string;
  label: string;
  placeholder: string;
  hint?: string;
  error?: string;
  required?: boolean;
  value: Place;
  onChange: (place: Place) => void;
};

/** Text input with Sri Lankan place suggestions. Free text is also accepted. */
export default function PlaceInput(props: Props) {
  const { ref, id, label, placeholder, hint, error, required } = props;
  const { value, onChange } = props;
  const { state, search, reset } = usePlaceSearch();
  const [active, setActive] = useState(-1);

  const suggestions = state.status === "done" ? state.suggestions : [];
  const open = state.status !== "idle";
  const listId = `${id}-suggestions`;
  const message = {
    idle: "",
    loading: strings.places.searching,
    error: strings.places.searchError,
    done: suggestions.length ? "" : strings.places.noResults,
  }[state.status];

  function close() {
    reset();
    setActive(-1);
  }

  function select({ placeId, main }: PlaceSuggestion) {
    onChange({ name: main, placeId });
    close();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Enter" && suggestions[active]) {
      event.preventDefault();
      select(suggestions[active]);
    } else if (
      (event.key === "ArrowDown" || event.key === "ArrowUp") &&
      suggestions.length
    ) {
      event.preventDefault();
      const count = suggestions.length;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((current) =>
        current < 0 && step < 0 ? count - 1 : (current + step + count) % count,
      );
    }
  }

  return (
    <div>
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          ref={ref}
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={suggestions.length > 0}
          aria-controls={listId}
          aria-activedescendant={
            suggestions[active] ? `${listId}-${active}` : undefined
          }
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : hint ? `${id}-hint` : undefined
          }
          required={required}
          maxLength={PLACE_SEARCH.maxChars}
          value={value.name}
          placeholder={placeholder}
          onChange={(event) => {
            onChange({ name: event.target.value });
            search(event.target.value);
            setActive(-1);
          }}
          onKeyDown={handleKeyDown}
          onBlur={close}
          className="min-h-12 w-full rounded-xl border border-line bg-white px-4 text-base aria-invalid:border-danger"
        />
        {open && (
          <div
            // Keeps focus in the input, so the list stays open while tapping it.
            onMouseDown={(event) => event.preventDefault()}
            className="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-xl border border-line bg-white shadow-lg"
          >
            <p role="status" className={message ? "px-4 py-3 text-muted" : ""}>
              {message}
            </p>
            <ul id={listId} role="listbox" aria-label={label}>
              {suggestions.map((suggestion, index) => (
                <li
                  key={suggestion.placeId}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={index === active}
                  onClick={() => select(suggestion)}
                  className="min-h-12 cursor-pointer border-b border-line px-4 py-2 hover:bg-surface aria-selected:bg-surface"
                >
                  <span className="block font-semibold">{suggestion.main}</span>
                  <span className="block text-sm text-muted">
                    {suggestion.secondary}
                  </span>
                </li>
              ))}
            </ul>
            {suggestions.length > 0 && (
              // Attribution required by the Geoapify free plan.
              <p translate="no" className="px-4 py-1 text-right text-xs text-muted">
                Powered by Geoapify · © OpenStreetMap contributors
              </p>
            )}
          </div>
        )}
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
