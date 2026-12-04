import Link from "next/link";
import Icon from "@/components/ui/Icon";

// Previous / next links that keep the current filters. `params` is the page's
// current search params as a plain object.
export default function Pagination({
  basePath,
  params,
  page,
  pageCount,
  total,
  perPage,
}) {
  if (total === 0) return null;
  const href = (p) => {
    const q = new URLSearchParams(params);
    if (p > 1) q.set("page", String(p));
    else q.delete("page");
    const s = q.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const from = (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, total);
  const link =
    "inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded border border-outline-variant font-label text-label-lg";

  return (
    <nav
      aria-label="Pages"
      className="flex flex-wrap items-center justify-between gap-gutter-md p-gutter-md border-t border-outline-variant"
    >
      <p className="font-body text-body-sm text-on-surface-variant">
        {from}–{to} of {total}
      </p>
      <div className="flex items-center gap-gutter-sm">
        {page > 1 ? (
          <Link
            href={href(page - 1)}
            className={`${link} hover:border-secondary hover:text-secondary`}
          >
            <Icon name="chevron_left" className="text-title-md" />
            Previous
          </Link>
        ) : (
          <span className={`${link} opacity-40`}>
            <Icon name="chevron_left" className="text-title-md" />
            Previous
          </span>
        )}
        <span className="font-label text-label-lg text-on-surface-variant">
          Page {page} of {pageCount}
        </span>
        {page < pageCount ? (
          <Link
            href={href(page + 1)}
            className={`${link} hover:border-secondary hover:text-secondary`}
          >
            Next
            <Icon name="chevron_right" className="text-title-md" />
          </Link>
        ) : (
          <span className={`${link} opacity-40`}>
            Next
            <Icon name="chevron_right" className="text-title-md" />
          </span>
        )}
      </div>
    </nav>
  );
}
