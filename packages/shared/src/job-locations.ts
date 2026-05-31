import { z } from "zod";
import { JOB_COUNTRIES, type JobCountry } from "./constants";
import { normalizeGeolocationCountryCode } from "./application-countries";

export const jobLocationSchema = z.object({
  value: z.string().min(1),
  label: z.string().min(1).max(200),
  city: z.string().min(1).max(100),
  countryCode: z.string().nullable(),
});

export type JobLocation = z.infer<typeof jobLocationSchema>;

export const jobLocationsSchema = z
  .array(jobLocationSchema)
  .min(1, "Add at least one location")
  .max(20, "Too many locations (max 20)");

export function normalizeJobCountryCode(code: string | null | undefined): JobCountry | null {
  if (!code) return null;
  const normalized = normalizeGeolocationCountryCode(code.trim().toUpperCase());
  if (!normalized) return null;
  return (JOB_COUNTRIES as readonly string[]).includes(normalized)
    ? (normalized as JobCountry)
    : null;
}

export function formatJobLocationsDisplay(locations: JobLocation[]): string {
  return locations.map((item) => item.label).join(" · ");
}

export function deriveJobCountryFromLocations(locations: JobLocation[]): JobCountry | null {
  const codes = locations
    .map((item) => normalizeJobCountryCode(item.countryCode))
    .filter(Boolean) as JobCountry[];

  if (codes.length === 0) return null;

  const first = codes[0];
  return codes.every((code) => code === first) ? first : null;
}

export function parseJobLocationsJson(raw: unknown): JobLocation[] | null {
  if (typeof raw !== "string" || !raw.trim()) return null;

  try {
    const parsed = jobLocationsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Load stored locations for edit forms; falls back to legacy single location string. */
export function parseStoredJobLocations(
  location: string,
  locationsJson: string | null | undefined,
): JobLocation[] {
  const parsed = locationsJson ? parseJobLocationsJson(locationsJson) : null;
  if (parsed?.length) return parsed;

  const label = location.trim();
  if (!label) return [];

  return [{ value: label, label, city: label, countryCode: null }];
}
