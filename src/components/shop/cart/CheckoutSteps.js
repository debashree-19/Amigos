import Link from "next/link";

const STEPS = ["Cart Review", "Shipping & GST", "Payment"];

// The dark banner over the cart and checkout pages. `step` is 1, 2 or 3.
export default function CheckoutSteps({ step, title }) {
  return (
    <section className="bg-primary text-on-primary border-b-4 border-secondary">
      <div className="max-w-7xl mx-auto px-page-margin py-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-gutter-xs font-label text-label-sm text-primary-container"
          >
            <Link href="/" className="hover:text-tertiary">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-tertiary">{title}</span>
          </nav>
          <h1 className="font-display text-display-lg-mobile lg:text-headline-lg text-on-primary">
            {title}
          </h1>
        </div>
        <ol className="flex flex-wrap items-center gap-gutter-sm font-label text-label-sm">
          {STEPS.map((name, i) => {
            const n = i + 1;
            return (
              <li key={name} className="flex items-center gap-gutter-sm">
                {i > 0 && (
                  <span className="text-primary-container" aria-hidden="true">
                    →
                  </span>
                )}
                <span
                  aria-current={n === step ? "step" : undefined}
                  className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full ${
                    n === step
                      ? "bg-secondary text-on-secondary"
                      : n < step
                        ? "bg-tertiary text-on-tertiary"
                        : "border border-primary-container text-on-primary"
                  }`}
                >
                  {n}. {name}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
