import Link from "next/link";
import { notFound } from "next/navigation";
import { getJobBySlug, incrementJobViewCount, isJobClosed } from "@/lib/jobs";
import { prisma } from "@jobbersoft/database";
import { JobDescription } from "@/components/job-description";
import { JobMeta } from "@/components/job-meta";
import { JobLanguages } from "@/components/job-languages";
import { JobListStats } from "@/components/job-list-stats";

type Props = { params: Promise<{ slug: string }> };

export default async function JobDetailPage({ params }: Props) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);

  if (!job) {
    notFound();
  }

  if (job.status !== "OPEN") {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-2xl font-bold">{job.title}</h1>
        <p className="mt-4 text-slate-600">
          This position is not accepting applications at this time.
        </p>
        <Link href="/careers" className="mt-6 inline-block text-brand-600 hover:underline">
          ← Back to all jobs
        </Link>
      </div>
    );
  }

  const isClosed = isJobClosed(job.closesAt);
  if (isClosed) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-2xl font-bold">{job.title}</h1>
        <p className="mt-4 text-slate-600">This posting has closed and is no longer accepting applications.</p>
        <Link href="/careers" className="mt-6 inline-block text-brand-600 hover:underline">
          ← Back to all jobs
        </Link>
      </div>
    );
  }

  await incrementJobViewCount(job.id);
  const { _count } = await prisma.job.findUniqueOrThrow({
    where: { id: job.id },
    select: { _count: { select: { applications: true } } },
  });

  return (
    <article>
      <Link href="/careers" className="text-sm text-brand-600 hover:underline">
        ← All jobs
      </Link>
      <h1 className="mt-4 text-3xl font-bold">{job.title}</h1>
      <div className="mt-2">
        <JobMeta
          department={job.department}
          location={job.location}
          workMode={job.workMode}
          country={job.country}
          employmentType={job.employmentType}
          salaryMin={job.salaryMin}
          salaryMax={job.salaryMax}
          salaryCurrency={job.salaryCurrency}
        />
      </div>
      <div className="mt-3">
        <JobListStats
          publishedAt={job.publishedAt}
          closesAt={job.closesAt}
          applicationCount={_count.applications}
        />
      </div>
      <JobDescription markdown={job.descriptionMd} />
      <JobLanguages languagesJson={job.languagesJson} />
      {job.loomVideoRequired && (
        <div className="mt-8 inline-flex items-center gap-2 rounded-lg border border-brand-100 bg-brand-50 px-4 py-2.5 text-sm font-medium text-slate-800">
          <svg
            className="h-5 w-5 shrink-0 text-brand-600"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
          Video introduction required
        </div>
      )}
      {job.audioRecordingRequired && (
        <div className="mt-8 inline-flex items-center gap-2 rounded-lg border border-brand-100 bg-brand-50 px-4 py-2.5 text-sm font-medium text-slate-800">
          <svg
            className="h-5 w-5 shrink-0 text-brand-600"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"
            />
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 10v2a7 7 0 01-14 0v-2" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 19v4" />
          </svg>
          Audio introduction required
        </div>
      )}
      <div className="mt-10">
        <Link
          href={`/careers/${job.slug}/apply`}
          className="inline-flex rounded-lg bg-brand-600 px-6 py-3 font-medium text-white transition hover:bg-brand-700"
        >
          Apply for this job
        </Link>
      </div>
    </article>
  );
}
