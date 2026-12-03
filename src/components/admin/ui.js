import Link from "next/link";
import Icon from "@/components/ui/Icon";

// Shared building blocks for admin pages, styled after the admin screenshots.

export function PageHeader({ title, crumbs = [], action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-lg">
      <div>
        <h1 className="font-headline text-headline-lg text-primary">{title}</h1>
        {crumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1 font-body text-body-sm text-on-surface-variant"
          >
            <Link href="/admin" className="hover:text-secondary">
              Dashboard
            </Link>
            {crumbs.map((c) => (
              <span key={c.label} className="flex items-center gap-1">
                <Icon name="chevron_right" className="text-body-md" />
                {c.href ? (
                  <Link href={c.href} className="hover:text-secondary">
                    {c.label}
                  </Link>
                ) : (
                  c.label
                )}
              </span>
            ))}
          </nav>
        )}
      </div>
      {action}
    </div>
  );
}

export function PrimaryLink({ href, icon = "add", children }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg uppercase tracking-wide hover:opacity-90"
    >
      <Icon name={icon} className="text-title-lg" />
      {children}
    </Link>
  );
}

export function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-md border border-outline-variant bg-surface ${className}`}
    >
      {children}
    </div>
  );
}

// Visual on/off switch. Wrap in a <button> or <label> to make it interactive.
export function Switch({ on }) {
  return (
    <span
      className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
        on ? "bg-primary" : "bg-outline-variant"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface shadow transition-transform ${
          on ? "translate-x-5.5" : "translate-x-0.5"
        }`}
      />
    </span>
  );
}

export function Badge({ tone = "neutral", children }) {
  const tones = {
    neutral: "bg-surface-container-high text-on-surface-variant",
    success: "bg-primary/10 text-primary",
    warning: "bg-tertiary/20 text-on-surface",
    danger: "bg-error/10 text-error",
  };
  return (
    <span
      className={`inline-flex items-center px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

// Table styles: cream header row as in the reference design.
export const table = {
  wrap: "overflow-x-auto",
  table: "w-full text-left font-body text-body-md",
  thead: "bg-tertiary-container text-on-surface",
  th: "px-gutter-md py-gutter-sm font-label text-label-lg whitespace-nowrap",
  tr: "border-t border-outline-variant hover:bg-surface-container-low",
  td: "px-gutter-md py-gutter-sm align-middle",
};
