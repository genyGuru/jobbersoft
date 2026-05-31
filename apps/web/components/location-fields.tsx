"use client";

import { useCallback, useMemo, useState } from "react";
import AsyncSelect from "react-select/async";
import type { GroupBase, StylesConfig } from "react-select";
import {
  APPLICATION_COUNTRIES_SORTED,
  normalizeGeolocationCountryCode,
} from "@jobbersoft/shared/application-countries";

type LocationFieldsProps = {
  countryError?: string;
  cityError?: string;
  phoneError?: string;
};

type LocationOption = {
  value: string;
  label: string;
  city: string;
  countryCode: string | null;
};

const inputClass = (err?: string) =>
  `mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-500 ${
    err ? "border-red-400" : "border-slate-300"
  }`;

function debouncePromise<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
  waitMs: number,
) {
  let timeout: ReturnType<typeof setTimeout> | undefined;

  return (...args: TArgs): Promise<TResult> =>
    new Promise((resolve) => {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => {
        void fn(...args).then(resolve);
      }, waitMs);
    });
}

function locationSelectStyles(
  hasError?: boolean,
): StylesConfig<LocationOption, false, GroupBase<LocationOption>> {
  const borderColor = hasError ? "#f87171" : "#cbd5e1";

  return {
  control: (base, state) => ({
    ...base,
    minHeight: "2.5rem",
    borderRadius: "0.5rem",
    borderColor,
    boxShadow: state.isFocused ? "0 0 0 2px rgb(37 99 235 / 0.5)" : "none",
    "&:hover": {
      borderColor,
    },
    fontSize: "0.875rem",
  }),
  menu: (base) => ({
    ...base,
    borderRadius: "0.5rem",
    overflow: "hidden",
    zIndex: 20,
  }),
  option: (base, state) => ({
    ...base,
    fontSize: "0.875rem",
    backgroundColor: state.isSelected
      ? "#2563eb"
      : state.isFocused
        ? "#eff6ff"
        : "white",
    color: state.isSelected ? "white" : "#334155",
  }),
  placeholder: (base) => ({
    ...base,
    color: "#94a3b8",
  }),
  singleValue: (base) => ({
    ...base,
    color: "#0f172a",
  }),
  input: (base) => ({
    ...base,
    color: "#0f172a",
  }),
};
}

export function LocationFields({ countryError, cityError, phoneError }: LocationFieldsProps) {
  const [country, setCountry] = useState("");
  const [selectedLocation, setSelectedLocation] = useState<LocationOption | null>(null);
  const [locating, setLocating] = useState(false);
  const [locateMessage, setLocateMessage] = useState<string | null>(null);

  const loadOptions = useMemo(
    () =>
      debouncePromise(async (inputValue: string): Promise<LocationOption[]> => {
        const query = inputValue.trim();
        if (query.length < 2) return [];

        const res = await fetch(`/api/geocode/search?q=${encodeURIComponent(query)}`);
        const data = (await res.json()) as {
          results?: Array<{
            id: string;
            label: string;
            city: string;
            countryCode: string | null;
          }>;
        };

        if (!res.ok || !data.results) return [];

        return data.results.map((item) => ({
          value: item.id,
          label: item.label,
          city: item.city,
          countryCode: item.countryCode,
        }));
      }, 350),
    [],
  );

  const handleLocationChange = useCallback((option: LocationOption | null) => {
    setSelectedLocation(option);
    setLocateMessage(null);
    if (option?.countryCode) {
      setCountry(option.countryCode);
    }
  }, []);

  async function handleLocateMe() {
    setLocateMessage(null);
    setLocating(true);

    if (!navigator.geolocation) {
      setLocateMessage("Location is not supported in this browser.");
      setLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const params = new URLSearchParams({
            lat: String(position.coords.latitude),
            lon: String(position.coords.longitude),
          });
          const res = await fetch(`/api/geocode/reverse?${params.toString()}`);
          const data = await res.json();

          if (!res.ok) {
            setLocateMessage(data.error ?? "Could not detect your location.");
            return;
          }

          const city = String(data.city ?? "").trim();
          const label = String(data.label ?? city).trim();
          const code = normalizeGeolocationCountryCode(String(data.countryCode ?? ""));

          if (label || city) {
            setSelectedLocation({
              value: "geolocation",
              label: label || city,
              city: city || label,
              countryCode: code,
            });
          }

          if (code) {
            setCountry(code);
          }

          if (!city && !code) {
            setLocateMessage("Could not determine city or country from your location.");
          }
        } catch {
          setLocateMessage("Could not detect your location. Search and select manually.");
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocateMessage("Location access denied. Search and select your location manually.");
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 },
    );
  }

  return (
    <>
      <input type="hidden" name="city" value={selectedLocation?.city ?? ""} required />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="country" className="block text-sm font-medium text-slate-700">
            Country <span className="text-red-500"> *</span>
          </label>
          <select
            id="country"
            name="country"
            required
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className={inputClass(countryError)}
          >
            <option value="" disabled>
              Select country
            </option>
            {APPLICATION_COUNTRIES_SORTED.map(({ code, label }) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
          {countryError && <p className="mt-1 text-sm text-red-600">{countryError}</p>}
        </div>
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
            Phone <span className="text-red-500"> *</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            placeholder="+1 555 123 4567"
            className={inputClass(phoneError)}
          />
          {phoneError && <p className="mt-1 text-sm text-red-600">{phoneError}</p>}
        </div>
      </div>

      <div>
        <div className="flex items-end justify-between gap-3">
          <label htmlFor="location" className="block text-sm font-medium text-slate-700">
            Location <span className="text-red-500"> *</span>
          </label>
          <button
            type="button"
            onClick={handleLocateMe}
            disabled={locating}
            className="shrink-0 text-sm font-medium text-brand-600 hover:text-brand-700 hover:underline disabled:opacity-60"
          >
            {locating ? "Locating…" : "Locate me"}
          </button>
        </div>
        <div className="mt-1">
          <AsyncSelect<LocationOption>
            inputId="location"
            instanceId="application-location"
            cacheOptions
            defaultOptions={false}
            loadOptions={loadOptions}
            value={selectedLocation}
            onChange={handleLocationChange}
            placeholder="Search city or state…"
            noOptionsMessage={({ inputValue }) =>
              inputValue.trim().length < 2
                ? "Type at least 2 characters"
                : "No locations found"
            }
            loadingMessage={() => "Searching…"}
            isClearable
            styles={locationSelectStyles(Boolean(cityError))}
          />
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Start typing a city or state, then choose from the list.
        </p>
        {cityError && <p className="mt-1 text-sm text-red-600">{cityError}</p>}
        {locateMessage && (
          <p className="mt-1 text-xs text-amber-700">{locateMessage}</p>
        )}
      </div>
    </>
  );
}
