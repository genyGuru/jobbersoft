import {
  formatJobLanguageRequirement,
  loadStoredJobLanguages,
  type JobLanguageRequirement,
} from "@jobbersoft/shared/job-languages";

type JobLanguagesProps = {
  languagesJson?: string | null;
  languages?: JobLanguageRequirement[];
};

export function JobLanguages({ languagesJson, languages }: JobLanguagesProps) {
  const items = languages ?? loadStoredJobLanguages(languagesJson);
  if (items.length === 0) return null;

  return (
    <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
      <h2 className="text-sm font-semibold text-slate-800">Language requirements</h2>
      <ul className="mt-2 space-y-1 text-sm text-slate-700">
        {items.map((item) => (
          <li key={`${item.language}-${item.level}`}>{formatJobLanguageRequirement(item)}</li>
        ))}
      </ul>
    </div>
  );
}
