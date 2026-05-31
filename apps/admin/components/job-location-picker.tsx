"use client";

import { useMemo, useState } from "react";
import AsyncSelect from "react-select/async";
import type { GroupBase, MultiValue, StylesConfig } from "react-select";
import type { JobLocation } from "@jobbersoft/shared";

type JobLocationPickerProps = {
  defaultLocations?: JobLocation[];
  error?: string;
};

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
): StylesConfig<JobLocation, true, GroupBase<JobLocation>> {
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
    multiValue: (base) => ({
      ...base,
      backgroundColor: "#eff6ff",
      borderRadius: "0.375rem",
    }),
    multiValueLabel: (base) => ({
      ...base,
      color: "#1e40af",
      fontSize: "0.8125rem",
    }),
    multiValueRemove: (base) => ({
      ...base,
      color: "#1e40af",
      ":hover": {
        backgroundColor: "#dbeafe",
        color: "#1e3a8a",
      },
    }),
    input: (base) => ({
      ...base,
      color: "#0f172a",
    }),
  };
}

export function JobLocationPicker({ defaultLocations = [], error }: JobLocationPickerProps) {
  const [locations, setLocations] = useState<JobLocation[]>(defaultLocations);

  const loadOptions = useMemo(
    () =>
      debouncePromise(async (inputValue: string): Promise<JobLocation[]> => {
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

  function handleChange(next: MultiValue<JobLocation>) {
    const deduped = next.filter(
      (item, index, array) => array.findIndex((entry) => entry.label === item.label) === index,
    );
    setLocations([...deduped]);
  }

  return (
    <div>
      <label htmlFor="job-locations" className="block text-sm font-medium text-slate-700">
        Locations <span className="text-red-500"> *</span>
      </label>
      <div className="mt-1">
        <AsyncSelect<JobLocation, true>
          inputId="job-locations"
          instanceId="job-locations"
          isMulti
          cacheOptions
          defaultOptions={false}
          loadOptions={loadOptions}
          value={locations}
          onChange={handleChange}
          getOptionValue={(option) => option.value}
          getOptionLabel={(option) => option.label}
          placeholder="Search city or state…"
          noOptionsMessage={({ inputValue }) =>
            inputValue.trim().length < 2
              ? "Type at least 2 characters"
              : "No locations found"
          }
          loadingMessage={() => "Searching…"}
          styles={locationSelectStyles(Boolean(error))}
        />
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Add one or more areas. Type a city or state, then choose from the list.
      </p>
      <input type="hidden" name="locationsJson" value={JSON.stringify(locations)} readOnly />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
