import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
        <Link href="/careers" className="text-xl font-semibold text-brand-700">
          Jobbersoft
        </Link>
        <span className="text-sm text-slate-500">Careers</span>
      </div>
    </header>
  );
}
