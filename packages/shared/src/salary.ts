export const SALARY_CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "SGD", "INR"] as const;

export type SalaryCurrency = (typeof SALARY_CURRENCIES)[number];

export const SALARY_CURRENCY_LABELS: Record<SalaryCurrency, string> = {
  USD: "USD ($)",
  EUR: "EUR (€)",
  GBP: "GBP (£)",
  CAD: "CAD (C$)",
  AUD: "AUD (A$)",
  SGD: "SGD (S$)",
  INR: "INR (₹)",
};

export function formatSalaryRange(
  salaryMin: number | null | undefined,
  salaryMax: number | null | undefined,
  salaryCurrency: string | null | undefined,
): string | null {
  const min = salaryMin ?? null;
  const max = salaryMax ?? null;
  if (min == null && max == null) return null;

  const currency = (salaryCurrency?.trim().toUpperCase() || "USD") as SalaryCurrency;
  let formatted: Intl.NumberFormat;
  try {
    formatted = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    });
  } catch {
    formatted = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    });
  }

  const fmt = (n: number) => formatted.format(n);

  if (min != null && max != null) {
    if (min === max) return fmt(min);
    return `${fmt(min)} – ${fmt(max)}`;
  }
  if (min != null) return `From ${fmt(min)}`;
  return `Up to ${fmt(max!)}`;
}
