import Link from "next/link";
import { getOpenJobs } from "@/lib/jobs";
import { JobMeta } from "@/components/job-meta";

export default async function CareersPage() {
  const jobs = await getOpenJobs();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Careers at Jobbersoft</h1>
        <p className="mt-2 text-slate-600">
          Build software. Grow your career. Explore our open roles below.
        </p>
      </div>

      {jobs.length === 0 ? (
        <p className="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-600">
          No open positions right now. Check back soon.
        </p>
      ) : (
        <ul className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white">
          {jobs.map((job) => (
            <li key={job.id}>
              <Link
                href={`/careers/${job.slug}`}
                className="block px-6 py-5 transition hover:bg-slate-50"
              >
                <h2 className="text-lg font-semibold text-brand-700">{job.title}</h2>
                <JobMeta
                  department={job.department}
                  location={job.location}
                  employmentType={job.employmentType}
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
