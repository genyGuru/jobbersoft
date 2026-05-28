import Link from "next/link";

type Props = { params: Promise<{ slug: string }> };

export default async function ApplySuccessPage({ params }: Props) {
  const { slug } = await params;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl text-green-700">
        ✓
      </div>
      <h1 className="text-2xl font-bold">Application received</h1>
      <p className="mt-3 text-slate-600">
        Thank you for applying to Jobbersoft. Our team will review your application and
        get back to you if there&apos;s a fit.
      </p>
      <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Link
          href={`/careers/${slug}`}
          className="text-brand-600 hover:underline"
        >
          View job posting
        </Link>
        <span className="hidden text-slate-300 sm:inline">·</span>
        <Link href="/careers" className="text-brand-600 hover:underline">
          Browse all jobs
        </Link>
      </div>
    </div>
  );
}
