import { normalizeGeolocationCountryCode } from "./application-countries";

export type NominatimAddress = {
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  state?: string;
  country?: string;
  country_code?: string;
};

export const NOMINATIM_HEADERS = {
  "User-Agent": "Jobbersoft/1.0 (location search)",
  Accept: "application/json",
} as const;

export function pickCityName(address: NominatimAddress): string {
  return (
    address.city ??
    address.town ??
    address.village ??
    address.municipality ??
    ""
  );
}

export function formatLocationSuggestion(address: NominatimAddress): {
  label: string;
  city: string;
  countryCode: string | null;
} {
  const city = pickCityName(address);
  const state = address.state ?? "";
  const country = address.country ?? "";
  const countryCode = normalizeGeolocationCountryCode(
    address.country_code?.toUpperCase() ?? "",
  );

  const main = city || state;
  const labelParts = [main, state && city ? state : null, country].filter(
    Boolean,
  ) as string[];
  const label = labelParts.join(", ");

  return {
    label: label || main || country,
    city: main || label,
    countryCode,
  };
}
