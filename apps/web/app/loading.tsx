export default function Loading() {
  return (
    <div
      className="flex min-h-[calc(100vh-12rem)] flex-col items-center justify-center px-4 pt-20"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex flex-col items-center gap-5">
        <div
          className="h-11 w-11 animate-spin rounded-full border-[3px] border-brand-100 border-t-brand-600"
          role="status"
          aria-label="Loading page"
        />
        <p className="text-sm font-medium tracking-wide text-slate-500">Loading…</p>
      </div>
    </div>
  );
}
