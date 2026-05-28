import Link from "next/link";
import { prisma } from "@jobbersoft/database";
import {
  EMPLOYMENT_TYPE_LABELS,
  JOB_STATUS_LABELS,
  type EmploymentType,
  type JobStatus,
} from "@jobbersoft/shared";

export default async function JobsPage() {
  const jobs = await prisma.job.findMany({
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Jobs</h1>
        <Link
          href="/jobs/new"
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          New job
        </Link>
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Department</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {jobs.map((job) => (
              <tr key={job.id}>
                <td className="px-4 py-3 font-medium">{job.title}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={job.status} />
                </td>
                <td className="px-4 py-3 text-slate-600">{job.department}</td>
                <td className="px-4 py-3 text-slate-600">
                  {EMPLOYMENT_TYPE_LABELS[job.employmentType as EmploymentType] ??
                    job.employmentType}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/jobs/${job.id}/edit`} className="text-brand-600 hover:underline">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {jobs.length === 0 && (
          <p className="px-4 py-8 text-center text-slate-500">No jobs yet.</p>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const label = JOB_STATUS_LABELS[status as JobStatus] ?? status;
  const colors =
    status === "OPEN"
      ? "bg-green-100 text-green-800"
      : status === "CLOSED"
        ? "bg-slate-100 text-slate-600"
        : "bg-amber-100 text-amber-800";

  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${colors}`}>
      {label}
    </span>
  );
}
