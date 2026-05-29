import {
  EMPLOYMENT_TYPE_LABELS,
  JOB_COUNTRY_LABELS,
  WORK_MODE_LABELS,
  type EmploymentType,
  type JobCountry,
  type WorkMode,
} from "@jobbersoft/shared/constants";
import { formatSalaryRange } from "@jobbersoft/shared/salary";

type JobMetaProps = {
  department: string;
  location: string;
  workMode?: string | null;
  country?: string | null;
  employmentType?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryCurrency?: string | null;
};

export function JobMeta({
  department,
  location,
  workMode,
  country,
  employmentType,
  salaryMin,
  salaryMax,
  salaryCurrency,
}: JobMetaProps) {
  const parts: string[] = [department, location];

  if (workMode) {
    parts.push(WORK_MODE_LABELS[workMode as WorkMode] ?? workMode);
  }

  if (country) {
    parts.push(JOB_COUNTRY_LABELS[country as JobCountry] ?? country);
  }

  if (employmentType) {
    const typeLabel =
      EMPLOYMENT_TYPE_LABELS[employmentType as EmploymentType] ?? employmentType;
    parts.push(typeLabel);
  }

  const salaryLabel = formatSalaryRange(salaryMin, salaryMax, salaryCurrency);
  if (salaryLabel) {
    parts.push(salaryLabel);
  }

  return <p className="text-sm text-slate-600">{parts.join(" · ")}</p>;
}
