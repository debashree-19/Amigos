import Link from "next/link";
import { site } from "@/config/site";
import { getActiveBrandNames } from "@/lib/catalog";

// Placeholder hero so the header and footer can be reviewed. The full home page is built in Phase 4.
export default async function Home() {
  const brands = await getActiveBrandNames();
  return (
    <section className="max-w-7xl mx-auto px-page-margin py-section">
      <div className="rounded-lg bg-primary text-on-primary p-gutter-xl flex flex-col gap-gutter-md">
        {brands.length > 0 && (
          <span className="self-start px-gutter-sm py-gutter-xs rounded-full bg-tertiary text-on-tertiary font-label text-label-sm">
            {brands.join(" · ")}
          </span>
        )}
        <h1 className="font-display text-display-lg-mobile md:text-display-lg max-w-2xl">
          Test &amp; measurement instruments, delivered across India
        </h1>
        <p className="font-body text-body-md text-primary-container max-w-xl">
          {site.description}
        </p>
        <Link
          href="/products"
          className="self-start px-gutter-lg py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90"
        >
          Shop Now
        </Link>
      </div>
    </section>
  );
}
