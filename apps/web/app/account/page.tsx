import Link from "next/link";
import { signOutAction } from "@/lib/actions/auth";
import { requireCompleteSignup } from "@/lib/candidate-session";

export default async function AccountPage() {
  const { candidate } = await requireCompleteSignup();

  return (
    <main className="mx-auto max-w-2xl px-4 pb-16 pt-24">
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My account</h1>
            <p className="mt-1 text-sm text-slate-600">{candidate.email}</p>
          </div>
          <form action={signOutAction}>
            <button
              type="submit"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Sign out
            </button>
          </form>
        </div>

        <dl className="mt-8 divide-y divide-slate-100 text-sm">
          <InfoRow label="Name" value={`${candidate.firstName ?? ""} ${candidate.lastName ?? ""}`.trim()} />
          <InfoRow label="Address" value={candidate.address} />
          <InfoRow label="Phone" value={candidate.phone} />
          <InfoRow label="LinkedIn" value={candidate.linkedinUrl} isLink />
          <InfoRow label="GitHub" value={candidate.githubUrl} isLink optional />
        </dl>
      </div>

      <div className="mt-6 flex flex-wrap gap-4 text-sm">
        <Link href="/careers" className="font-medium text-brand-600 hover:underline">
          Browse jobs →
        </Link>
        <Link href="/" className="text-slate-600 hover:underline">
          Back to home
        </Link>
      </div>
    </main>
  );
}

function InfoRow({
  label,
  value,
  isLink,
  optional,
}: {
  label: string;
  value: string | null | undefined;
  isLink?: boolean;
  optional?: boolean;
}) {
  const display = value?.trim();
  return (
    <div className="grid gap-1 py-4 sm:grid-cols-3">
      <dt className="font-medium text-slate-700">{label}</dt>
      <dd className="text-slate-600 sm:col-span-2">
        {!display ? (
          optional ? "—" : "—"
        ) : isLink ? (
          <a href={display} target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline">
            {display}
          </a>
        ) : (
          display
        )}
      </dd>
    </div>
  );
}
