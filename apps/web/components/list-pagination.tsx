import Link from "next/link";
import {
  buildQueryString,
  getPaginationRange,
} from "@jobbersoft/shared/pagination";

type ListPaginationProps = {
  basePath: string;
  page: number;
  totalPages: number;
  total: number;
  params?: Record<string, string | undefined>;
};

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      {direction === "left" ? (
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      )}
    </svg>
  );
}

export function ListPagination({
  basePath,
  page,
  totalPages,
  total,
  params = {},
}: ListPaginationProps) {
  if (total === 0 || totalPages <= 1) return null;

  function hrefForPage(nextPage: number) {
    return `${basePath}${buildQueryString({
      ...params,
      page: nextPage > 1 ? String(nextPage) : undefined,
    })}`;
  }

  const range = getPaginationRange(page, totalPages);

  return (
    <nav
      className="flex items-center justify-center gap-1 py-2"
      aria-label="Pagination"
    >
      {page > 1 ? (
        <Link
          href={hrefForPage(page - 1)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
          aria-label="Previous page"
        >
          <ChevronIcon direction="left" />
        </Link>
      ) : (
        <span
          className="flex h-10 w-10 items-center justify-center rounded-full text-slate-300"
          aria-hidden
        >
          <ChevronIcon direction="left" />
        </span>
      )}

      {range.map((p, i) =>
        p === null ? (
          <span key={`ellipsis-${i}`} className="px-1 text-slate-400">
            …
          </span>
        ) : p === page ? (
          <span
            key={p}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-sm font-semibold text-white"
            aria-current="page"
          >
            {p}
          </span>
        ) : (
          <Link
            key={p}
            href={hrefForPage(p)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
          >
            {p}
          </Link>
        ),
      )}

      {page < totalPages ? (
        <Link
          href={hrefForPage(page + 1)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
          aria-label="Next page"
        >
          <ChevronIcon direction="right" />
        </Link>
      ) : (
        <span
          className="flex h-10 w-10 items-center justify-center rounded-full text-slate-300"
          aria-hidden
        >
          <ChevronIcon direction="right" />
        </span>
      )}
    </nav>
  );
}
