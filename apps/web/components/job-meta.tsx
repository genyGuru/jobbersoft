import { EMPLOYMENT_TYPE_LABELS, type EmploymentType } from "@jobbersoft/shared/constants";

type JobMetaProps = {
  department: string;
  location: string;
  employmentType: string;
};

export function JobMeta({ department, location, employmentType }: JobMetaProps) {
  const typeLabel =
    EMPLOYMENT_TYPE_LABELS[employmentType as EmploymentType] ?? employmentType;

  return (
    <p className="text-sm text-slate-600">
      {department} · {location} · {typeLabel}
    </p>
  );
}
