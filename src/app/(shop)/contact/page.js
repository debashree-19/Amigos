import { Suspense } from "react";
import ContactForm from "@/components/shop/ContactForm";
import Icon from "@/components/ui/Icon";
import { site } from "@/config/site";
import { getCurrentUser } from "@/lib/auth-guards";
import { getStoreProduct } from "@/lib/storefront";

// Contact Us. Text and details from the client's "ABOUT US GLOBAL" document.

export const metadata = {
  title: "Contact Us",
  description:
    "Contact Amigos Global Solutions, Ambala City, Haryana, for scientific and test & measurement instruments: quotations, bulk and institutional orders.",
};

const a = site.address;
const fullAddress = `${a.line1}, ${a.city}, ${a.state} – ${a.pincode}, ${a.country}`;
const mapQuery = encodeURIComponent(
  `${a.line1}, ${a.city}, ${a.state} ${a.pincode}`,
);

export default function ContactPage({ searchParams }) {
  return (
    <>
      {/* The navbar floats over the top of the banner photo */}
      <section className="relative isolate overflow-hidden bg-primary text-on-primary border-b-4 border-secondary -mt-(--header-h)">
        <picture className="absolute inset-0 -z-10">
          <source
            media="(max-width: 639px)"
            srcSet="/banner/contact-us-mobile.webp"
          />
          <source
            media="(max-width: 1279px)"
            srcSet="/banner/contact-us-md.webp"
          />
          <img
            src="/banner/contact-us.webp"
            alt=""
            fetchPriority="high"
            className="w-full h-full object-cover object-right"
          />
        </picture>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-b from-primary/90 via-primary/75 to-primary/30 sm:bg-linear-to-r sm:from-primary/85 sm:via-primary/55 sm:to-transparent sm:to-70%"
        />
        <div className="max-w-7xl mx-auto px-page-margin pt-[calc(var(--header-h)+3rem)] pb-16 lg:pb-24 lg:pt-[calc(var(--header-h)+4rem)] flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-tertiary uppercase tracking-wider">
            Contact Us
          </span>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg max-w-2xl">
            Let&apos;s Connect and Grow Together!
          </h1>
          <p className="font-body text-body-md text-white/90 max-w-xl">
            Whether you are looking for a specific scientific instrument, need
            assistance selecting the right equipment or have a business enquiry,
            our team would be happy to hear from you.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-7 rounded-lg bg-surface border border-outline-variant shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-lg text-primary">
              Contact Form
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Please share your details and requirements. Our team will get in
              touch with you.
            </p>
          </div>
          <Suspense fallback={<div className="h-96" />}>
            <PrefilledForm searchParams={searchParams} />
          </Suspense>
        </div>

        <aside className="lg:col-span-5 flex flex-col gap-gutter-md">
          <address className="not-italic rounded-lg bg-secondary-container border-2 border-secondary p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-on-secondary-container">
              Get in Touch
            </h2>
            <Detail icon="business" label="Company">
              {site.legalName}
            </Detail>
            {site.phone && (
              <Detail icon="call" label="Phone / WhatsApp">
                <a href={`tel:${site.phone}`} className="hover:text-secondary">
                  {site.phone}
                </a>
              </Detail>
            )}
            {site.email && (
              <Detail icon="mail" label="Email">
                <a
                  href={`mailto:${site.email}`}
                  className="hover:text-secondary break-all"
                >
                  {site.email}
                </a>
              </Detail>
            )}
            <Detail icon="location_on" label="Address">
              {fullAddress}
            </Detail>
            {site.whatsapp && (
              <a
                href={`https://wa.me/${site.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="self-start inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90"
              >
                <Icon name="chat" />
                Chat on WhatsApp
              </a>
            )}
          </address>

          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-primary">
              Business Enquiries
            </h2>
            <p className="font-body text-body-md text-on-surface">
              For product enquiries, quotations, bulk requirements,
              institutional purchases and business associations, please contact
              us by phone or email.
            </p>
            <p className="font-body text-body-md text-on-surface-variant">
              At Amigos Global Solutions Private Limited, we value every enquiry
              and look forward to helping you find the right solution.
            </p>
          </div>
        </aside>
      </section>

      <section className="max-w-7xl mx-auto px-page-margin pb-section flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-lg text-primary">
            Find Us
          </h2>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-secondary hover:underline"
          >
            <Icon name="directions" />
            Open in Google Maps
          </a>
        </div>
        <div className="rounded-lg overflow-hidden border border-outline-variant shadow-sm bg-surface-container-low">
          <iframe
            title={`Map: ${fullAddress}`}
            src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-[360px] lg:h-[440px] border-0"
          />
        </div>
      </section>

      <section className="bg-primary text-on-primary">
        <p className="max-w-7xl mx-auto px-page-margin py-gutter-xl text-center font-headline text-headline-md">
          {site.legalName}{" "}
          <span className="block text-tertiary">
            Your Trusted Partner in Scientific &amp; Measurement Solutions.
          </span>
        </p>
      </section>
    </>
  );
}

// The form, with the subject filled in when the visitor came from a product's
// "Request a Quote" (?product=<slug>&model=<sku>), and their details if logged in.
async function PrefilledForm({ searchParams }) {
  const { product, model } = await searchParams;
  const [user, p] = await Promise.all([
    getCurrentUser(),
    typeof product === "string" && product.length < 200
      ? getStoreProduct(product)
      : null,
  ]);
  const sku =
    p && typeof model === "string"
      ? p.models.find((m) => m.sku === model)?.sku
      : null;
  return (
    <ContactForm
      defaults={{
        name: user?.name ?? "",
        email: user?.email ?? "",
        phone: user?.phone ?? "",
        company: "",
        subject: p ? `Quotation: ${p.title}${sku ? ` (${sku})` : ""}` : "",
      }}
    />
  );
}

function Detail({ icon, label, children }) {
  return (
    <div className="flex items-start gap-gutter-sm">
      <Icon name={icon} className="text-secondary shrink-0" />
      <div className="flex flex-col">
        <span className="font-label text-label-sm text-on-secondary-container uppercase">
          {label}
        </span>
        <span className="font-body text-body-md text-on-secondary-container">
          {children}
        </span>
      </div>
    </div>
  );
}
