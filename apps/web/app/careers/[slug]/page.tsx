import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { getJobBySlug } from "@/lib/jobs";
import { JobMeta } from "@/components/job-meta";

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
          employmentType={job.employmentType}
        />
      </div>
      <div className="prose prose-slate mt-8 max-w-none">
        <ReactMarkdown>{job.descriptionMd}</ReactMarkdown>
      </div>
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
