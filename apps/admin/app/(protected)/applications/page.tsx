import Link from "next/link";
import { parsePaginationParams } from "@jobbersoft/shared/pagination";
import { APPLICATION_STATUS_LABELS, type ApplicationStatus } from "@jobbersoft/shared";
import { ListPagination } from "@/components/list-pagination";
import { listApplications } from "@/lib/queries/applications";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ApplicationsPage({ searchParams }: Props) {
  const params = await searchParams;
  const { page } = parsePaginationParams(params);
  const { items: applications, pagination } = await listApplications(page);

  return (
    <div>
      <h1 className="text-2xl font-bold">Applications</h1>

      <div className="mt-6 space-y-4">
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Applicant</th>
                <th className="px-4 py-3 font-medium">Job</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Submitted</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => (
                <tr key={app.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">
                      {app.firstName} {app.lastName}
                    </p>
                    <p className="text-slate-500">{app.email}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{app.job.title}</td>
                  <td className="px-4 py-3">
                    {APPLICATION_STATUS_LABELS[app.status as ApplicationStatus] ?? app.status}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {app.createdAt.toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/applications/${app.id}`}
                      className="text-brand-600 hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {applications.length === 0 && (
            <p className="px-4 py-8 text-center text-slate-500">No applications yet.</p>
          )}
        </div>
        <ListPagination
          basePath="/applications"
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
        />
      </div>
    </div>
  );
}
