import Link from "next/link";
import { prisma } from "@jobbersoft/database";

export default async function DashboardPage() {
  const [openJobs, newApplications, totalApplications] = await Promise.all([
    prisma.job.count({ where: { status: "OPEN" } }),
    prisma.application.count({ where: { status: "NEW" } }),
    prisma.application.count(),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Open jobs" value={openJobs} href="/jobs" />
        <StatCard label="New applications" value={newApplications} href="/applications" />
        <StatCard label="Total applications" value={totalApplications} href="/applications" />
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  href,
}: {
  label: string;
  value: number;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-lg border border-slate-200 bg-white p-6 transition hover:border-brand-600"
    >
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </Link>
  );
}
