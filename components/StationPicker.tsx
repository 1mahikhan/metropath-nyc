"use client";

import { useEffect, useId, useState } from "react";

export type StationOption = { id: string; name: string; routes: string[] };

type StationPickerProps = {
  label: string;
  placeholder: string;
  value: StationOption | null;
  onChange: (station: StationOption | null) => void;
};

export default function StationPicker({ label, placeholder, value, onChange }: StationPickerProps) {
  const inputId = useId();
  const [text, setText] = useState(value?.name ?? "");
  const [matches, setMatches] = useState<StationOption[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const query = text.trim();
    if (query === "" || query === value?.name) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/stations?q=" + encodeURIComponent(query), { signal: controller.signal });
        const data = await response.json();
        setMatches(data.stations);
        setIsOpen(true);
      } catch {
        // A newer keystroke cancelled this search.
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text, value?.name]);

  const isSearching = text.trim() !== "" && text.trim() !== value?.name;
  const showMatches = isOpen && isSearching && matches.length > 0;

  function choose(station: StationOption) {
    onChange(station);
    setText(station.name);
    setMatches([]);
    setIsOpen(false);
  }

  return (
    <div className="relative mb-5">
      <label htmlFor={inputId} className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <input
        id={inputId}
        type="text"
        autoComplete="off"
        placeholder={placeholder}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          onChange(null);
        }}
        onFocus={() => setIsOpen(matches.length > 0)}
        onBlur={() => setTimeout(() => setIsOpen(false), 150)}
        className="w-full border border-gray-400 text-black rounded-lg px-4 py-3"
      />
      {showMatches && (
        <ul className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-72 overflow-auto">
          {matches.map((station) => (
            <li key={station.id}>
              <button
                type="button"
                onClick={() => choose(station)}
                className="w-full text-left px-4 py-2 hover:bg-gray-100 flex justify-between gap-3 text-black"
              >
                <span>{station.name}</span>
                <span className="text-sm text-gray-500">{station.routes.join(" ")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
