import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@jobbersoft/database";
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABELS,
  applicationCountryLabel,
  parseAnswersJson,
  formatAnswerForDisplay,
  parseQuestionOptions,
  formatApplicationLanguageLevel,
  loadStoredApplicationLanguageLevels,
  type ApplicationStatus,
  type QuestionType,
} from "@jobbersoft/shared";
import { updateApplicationStatus } from "@/lib/actions/applications";

type Props = { params: Promise<{ id: string }> };

const applicationDetailSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  phone: true,
  country: true,
  city: true,
  linkedinUrl: true,
  coverLetter: true,
  loomVideoUrl: true,
  audioRecordingPath: true,
  answers: true,
  languageLevelsJson: true,
  resumePath: true,
  status: true,
  createdAt: true,
  job: {
    select: {
      title: true,
      questions: {
        orderBy: { sortOrder: "asc" as const },
        select: { id: true, label: true, type: true },
      },
    },
  },
} as const;

export default async function ApplicationDetailPage({ params }: Props) {
  const { id } = await params;
  const application = await prisma.application.findUnique({
    where: { id },
    select: applicationDetailSelect,
  });

  if (!application) notFound();

  const answers = parseAnswersJson(application.answers);
  const languageLevels = loadStoredApplicationLanguageLevels(application.languageLevelsJson);

  return (
    <div className="max-w-4xl">
      <Link href="/applications" className="text-sm text-brand-600 hover:underline">
        ← All applications
      </Link>
      <h1 className="mt-4 text-2xl font-bold">
        {application.firstName} {application.lastName}
      </h1>
      <p className="text-slate-600">Applied for {application.job.title}</p>

      <div className="mt-6 space-y-6">
        <section className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="font-semibold">Contact</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <Row label="Email" value={application.email} />
            {application.phone && <Row label="Phone" value={application.phone} />}
            {(application.city || application.country) && (
              <Row
                label="Location"
                value={[application.city, applicationCountryLabel(application.country)]
                  .filter(Boolean)
                  .join(", ")}
              />
            )}
            {application.country && !application.city && (
              <Row label="Country" value={applicationCountryLabel(application.country) ?? application.country} />
            )}
            {application.linkedinUrl && (
              <Row
                label="LinkedIn"
                value={
                  <a
                    href={application.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-600 hover:underline"
                  >
                    {application.linkedinUrl}
                  </a>
                }
              />
            )}
          </dl>
        </section>

        {languageLevels.length > 0 && (
          <section className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="font-semibold">Language skills</h2>
            <ul className="mt-3 space-y-1 text-sm text-slate-700">
              {languageLevels.map((item) => (
                <li key={item.language}>{formatApplicationLanguageLevel(item)}</li>
              ))}
            </ul>
          </section>
        )}

        {application.coverLetter && (
          <section className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="font-semibold">Cover letter</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">
              {application.coverLetter}
            </p>
          </section>
        )}

        {application.job.questions.length > 0 && (
          <section className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="font-semibold">Application questions</h2>
            <dl className="mt-3 space-y-4 text-sm">
              {application.job.questions.map((q) => (
                <div key={q.id}>
                  <dt className="font-medium text-slate-700">{q.label}</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-slate-600">
                    {formatAnswerForDisplay(q.type, answers[q.id] ?? "")}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {application.audioRecordingPath && (
          <section className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="font-semibold">Audio introduction</h2>
            <audio
              controls
              src={`/api/applications/${application.id}/audio`}
              className="mt-3 w-full"
            />
          </section>
        )}

        {application.loomVideoUrl && (
          <section className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="font-semibold">Video introduction</h2>
            <a
              href={application.loomVideoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-sm text-brand-600 hover:underline"
            >
              Open Loom video
            </a>
          </section>
        )}

        <section className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="font-semibold">Resume</h2>
          {application.resumePath ? (
            <>
              <iframe
                src={`/api/applications/${application.id}/resume`}
                title={`${application.firstName} ${application.lastName} resume`}
                className="mt-3 h-[min(80vh,900px)] w-full rounded-lg border border-slate-200 bg-slate-50"
              />
              <a
                href={`/api/applications/${application.id}/resume`}
                className="mt-3 inline-block text-sm text-brand-600 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open PDF in new tab
              </a>
            </>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No resume on file</p>
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="font-semibold">Status</h2>
          <form action={updateApplicationStatus} className="mt-3 flex flex-wrap items-end gap-3">
            <input type="hidden" name="id" value={application.id} />
            <select
              name="status"
              defaultValue={application.status}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {APPLICATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {APPLICATION_STATUS_LABELS[s as ApplicationStatus]}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              Update status
            </button>
          </form>
          <p className="mt-2 text-xs text-slate-500">
            Submitted {application.createdAt.toLocaleString()}
          </p>
        </section>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex gap-2">
      <dt className="w-24 shrink-0 text-slate-500">{label}</dt>
      <dd className="text-slate-900">{value}</dd>
    </div>
  );
}
