/** ISO 3166-1 alpha-2 codes for applicant country selection (Greenhouse-style). */
export const APPLICATION_COUNTRY_CODES = [
  "AF", "AL", "DZ", "AR", "AU", "AT", "BD", "BE", "BR", "BG", "CA", "CL", "CN", "CO", "CR",
  "HR", "CY", "CZ", "DK", "EG", "EE", "FI", "FR", "DE", "GH", "GR", "HK", "HU", "IN", "ID",
  "IE", "IL", "IT", "JP", "JO", "KE", "KW", "LV", "LB", "LT", "LU", "MY", "MX", "MA", "NL",
  "NZ", "NG", "NO", "PK", "PE", "PH", "PL", "PT", "QA", "RO", "SA", "RS", "SG", "SK", "SI",
  "ZA", "KR", "ES", "LK", "SE", "CH", "TW", "TH", "TR", "UA", "AE", "UK", "US", "UY", "VN",
] as const;

export type ApplicationCountryCode = (typeof APPLICATION_COUNTRY_CODES)[number];

export const APPLICATION_COUNTRY_LABELS: Record<ApplicationCountryCode, string> = {
  AF: "Afghanistan",
  AL: "Albania",
  DZ: "Algeria",
  AR: "Argentina",
  AU: "Australia",
  AT: "Austria",
  BD: "Bangladesh",
  BE: "Belgium",
  BR: "Brazil",
  BG: "Bulgaria",
  CA: "Canada",
  CL: "Chile",
  CN: "China",
  CO: "Colombia",
  CR: "Costa Rica",
  HR: "Croatia",
  CY: "Cyprus",
  CZ: "Czech Republic",
  DK: "Denmark",
  EG: "Egypt",
  EE: "Estonia",
  FI: "Finland",
  FR: "France",
  DE: "Germany",
  GH: "Ghana",
  GR: "Greece",
  HK: "Hong Kong",
  HU: "Hungary",
  IN: "India",
  ID: "Indonesia",
  IE: "Ireland",
  IL: "Israel",
  IT: "Italy",
  JP: "Japan",
  JO: "Jordan",
  KE: "Kenya",
  KW: "Kuwait",
  LV: "Latvia",
  LB: "Lebanon",
  LT: "Lithuania",
  LU: "Luxembourg",
  MY: "Malaysia",
  MX: "Mexico",
  MA: "Morocco",
  NL: "Netherlands",
  NZ: "New Zealand",
  NG: "Nigeria",
  NO: "Norway",
  PK: "Pakistan",
  PE: "Peru",
  PH: "Philippines",
  PL: "Poland",
  PT: "Portugal",
  QA: "Qatar",
  RO: "Romania",
  SA: "Saudi Arabia",
  RS: "Serbia",
  SG: "Singapore",
  SK: "Slovakia",
  SI: "Slovenia",
  ZA: "South Africa",
  KR: "South Korea",
  ES: "Spain",
  LK: "Sri Lanka",
  SE: "Sweden",
  CH: "Switzerland",
  TW: "Taiwan",
  TH: "Thailand",
  TR: "Turkey",
  UA: "Ukraine",
  AE: "United Arab Emirates",
  UK: "United Kingdom",
  US: "United States",
  UY: "Uruguay",
  VN: "Vietnam",
};

export const APPLICATION_COUNTRIES_SORTED = APPLICATION_COUNTRY_CODES.map((code) => ({
  code,
  label: APPLICATION_COUNTRY_LABELS[code],
})).sort((a, b) => a.label.localeCompare(b.label));

export function isApplicationCountryCode(code: string): code is ApplicationCountryCode {
  return (APPLICATION_COUNTRY_CODES as readonly string[]).includes(code);
}

/** Map ISO country codes from geolocation (GB → UK for our list). */
export function normalizeGeolocationCountryCode(code: string): ApplicationCountryCode | null {
  const upper = code.trim().toUpperCase();
  const mapped = upper === "GB" ? "UK" : upper;
  return isApplicationCountryCode(mapped) ? mapped : null;
}

export function applicationCountryLabel(code: string | null | undefined): string | null {
  if (!code || !isApplicationCountryCode(code)) return null;
  return APPLICATION_COUNTRY_LABELS[code];
}
