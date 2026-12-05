import Link from "next/link";
import { site } from "@/config/site";

const POLICIES = [
  { label: "Shipping Policy", href: "/shipping-policy" },
  { label: "Returns & Refunds", href: "/returns" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
];

// The shared layout of the policy pages: a banner, the policy text and links
// to the other policies.
export default function PolicyPage({ title, intro, updated, path, children }) {
  return (
    <>
      <section className="bg-primary text-on-primary border-b-4 border-secondary">
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-tertiary uppercase tracking-wider">
            Customer Service
          </span>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg">
            {title}
          </h1>
          <p className="font-body text-body-md text-primary-container max-w-3xl">
            {intro}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <article className="lg:col-span-8 rounded-lg bg-surface border border-outline-variant shadow-sm p-gutter-lg">
          <p className="font-body text-body-sm text-on-surface-variant">
            Last updated: {updated}
          </p>
          <div className="rich-text mt-gutter-md">{children}</div>
        </article>

        <aside className="lg:col-span-4 flex flex-col gap-gutter-md lg:sticky lg:top-24">
          <nav
            aria-label="Policies"
            className="rounded-lg bg-surface border border-outline-variant p-gutter-lg flex flex-col gap-gutter-sm"
          >
            <h2 className="font-headline text-headline-md text-primary">
              Our Policies
            </h2>
            <ul className="flex flex-col gap-gutter-xs">
              {POLICIES.map((p) => (
                <li key={p.href}>
                  <Link
                    href={p.href}
                    aria-current={p.href === path ? "page" : undefined}
                    className={`font-body text-body-md hover:text-secondary ${
                      p.href === path
                        ? "text-secondary font-semibold"
                        : "text-on-surface"
                    }`}
                  >
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="rounded-lg bg-secondary-container border-2 border-secondary p-gutter-lg flex flex-col gap-gutter-xs text-on-secondary-container">
            <h2 className="font-headline text-headline-md">Questions?</h2>
            <p className="font-body text-body-md">
              Our team is happy to help with any order or policy question.
            </p>
            {site.phone && (
              <a
                href={`tel:${site.phone}`}
                className="font-body text-body-md hover:text-secondary tabular-nums"
              >
                {site.phone}
              </a>
            )}
            {site.email && (
              <a
                href={`mailto:${site.email}`}
                className="font-body text-body-md hover:text-secondary break-all"
              >
                {site.email}
              </a>
            )}
            <Link
              href="/contact"
              className="mt-gutter-xs font-label text-label-lg text-secondary underline"
            >
              Contact Us
            </Link>
          </div>
        </aside>
      </section>
    </>
  );
}

// The company's contact block, used at the end of each policy.
export function PolicyContact() {
  const a = site.address;
  return (
    <p>
      {site.legalName}
      <br />
      {a.line1}, {a.city}, {a.state} – {a.pincode}, {a.country}
      {site.phone && (
        <>
          <br />
          Phone / WhatsApp: <a href={`tel:${site.phone}`}>{site.phone}</a>
        </>
      )}
      {site.email && (
        <>
          <br />
          Email: <a href={`mailto:${site.email}`}>{site.email}</a>
        </>
      )}
    </p>
  );
}
