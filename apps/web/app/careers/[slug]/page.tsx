import Link from "next/link";
import { notFound } from "next/navigation";
import { getJobBySlug, incrementJobViewCount } from "@/lib/jobs";
import { prisma } from "@jobbersoft/database";
import { JobDescription } from "@/components/job-description";
import { JobMeta } from "@/components/job-meta";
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

  const isClosed = job.closesAt != null && job.closesAt <= new Date();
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
          viewCount={job.viewCount + 1}
        />
      </div>
      <JobDescription markdown={job.descriptionMd} />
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
