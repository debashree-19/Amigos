import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { site } from "@/config/site";
import Logo from "./Logo";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "All Products", href: "/products" },
      { label: "Compare", href: "/compare" },
      { label: "Search", href: "/search" },
    ],
  },
  {
    title: "Customer Service",
    links: [
      { label: "Shipping Policy", href: "/shipping-policy" },
      { label: "Returns & Refunds", href: "/returns" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms & Conditions", href: "/terms" },
    ],
  },
  {
    title: "Our Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Contact Us", href: "/contact" },
      { label: "Chamber", href: "/chamber" },
      { label: "Blog", href: "/blog" },
    ],
  },
];

export default async function Footer() {
  "use cache"; // Cache Components requires timestamps (the copyright year) to be cached
  const { address } = site;
  const addressLine = [
    address.line1,
    address.city,
    address.state,
    address.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <footer className="mt-auto bg-primary text-on-primary border-t-4 border-secondary">
      <div className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <div className="lg:col-span-4 flex flex-col gap-gutter-md">
          <span className="self-start rounded-lg bg-white p-gutter-md shadow-md">
            <Logo variant="full" className="h-24" />
          </span>
          <p className="font-body text-body-sm text-primary-container">
            {site.description}
          </p>
          <ul className="flex flex-col gap-gutter-sm font-body text-body-sm">
            <li className="flex items-start gap-gutter-sm">
              <Icon
                name="location_on"
                className="text-title-md text-tertiary"
              />
              {addressLine}
            </li>
            {site.phone && (
              <li className="flex items-center gap-gutter-sm">
                <Icon name="call" className="text-title-md text-tertiary" />
                <a
                  href={`tel:${site.phone}`}
                  className="hover:text-tertiary tabular-nums"
                >
                  {site.phone}
                </a>
              </li>
            )}
            {site.email && (
              <li className="flex items-center gap-gutter-sm">
                <Icon name="mail" className="text-title-md text-tertiary" />
                <a
                  href={`mailto:${site.email}`}
                  className="hover:text-tertiary"
                >
                  {site.email}
                </a>
              </li>
            )}
          </ul>
        </div>
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg">
          {COLUMNS.map((col) => (
            <div key={col.title} className="flex flex-col gap-gutter-sm">
              <h3 className="font-headline text-headline-md">{col.title}</h3>
              <ul className="flex flex-col gap-gutter-xs">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="font-body text-body-md text-primary-container hover:text-tertiary transition-colors"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-outline">
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-md flex flex-col md:flex-row items-center justify-between gap-gutter-xs text-center font-body text-body-sm text-primary-container">
          <p>
            © {new Date().getFullYear()} {site.legalName}. All rights reserved.
            {site.gstin && (
              <span className="block sm:inline"> · GSTIN {site.gstin}</span>
            )}
          </p>
          <p>
            Designed and developed by{" "}
            <a
              href="https://webnetic.tech/"
              target="_blank"
              rel="noopener"
              className="font-label text-tertiary hover:underline"
            >
              Webnetic
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
