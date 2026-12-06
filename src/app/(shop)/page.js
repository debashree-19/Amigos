import Link from "next/link";
import Carousel from "@/components/shop/home/Carousel";
import HeroSlider from "@/components/shop/home/HeroSlider";
import Marquee from "@/components/shop/home/Marquee";
import ProductCard from "@/components/shop/ProductCard";
import Icon from "@/components/ui/Icon";
import { site } from "@/config/site";
import { imageUrl } from "@/lib/image-url";
import {
  getHomeBanners,
  getHomeCategories,
  getStoreBrands,
  listProducts,
} from "@/lib/storefront";

const LATEST = {
  categoryId: null,
  q: "",
  brands: [],
  min: null,
  max: null,
  inStock: false,
  specs: {},
  sort: "newest",
  page: 1,
};
// The products marked Best Seller in the admin.
const BEST_SELLERS = { ...LATEST, sort: "featured", bestSeller: true };

const VALUES = [
  {
    icon: "receipt_long",
    title: "GST Tax Invoice",
    text: "With your GSTIN, for input tax credit.",
  },
  {
    icon: "verified",
    title: "Genuine Instruments",
    text: "Sourced for Indian labs and industry.",
  },
  {
    icon: "local_shipping",
    title: "Shipping Across India",
    text: "Packed securely, sent from Ambala.",
  },
  {
    icon: "support_agent",
    title: "Help Choosing",
    text: "Call or WhatsApp us before you buy.",
  },
];

// Shown until the admin adds slides in Home Banners: a product photo from
// each of these categories (or the first categories with photos).
const FALLBACK_SLIDES = [
  {
    path: "oscilloscopes",
    heading: "Precision You Can Measure.",
    highlight: "Instruments for Every Lab.",
    text: "Oscilloscopes, meters, analysers and sources for labs, industry and education.",
    buttonLabel: "Shop Instruments",
    link: "/products",
    secondary: { label: "Browse Categories", href: "#categories" },
  },
  {
    path: "multimeters-and-field-testers",
    heading: "Built for the Field.",
    highlight: "Trusted on the Bench.",
    text: "Multimeters, clamp meters and testers you can rely on, on site and on the bench.",
    buttonLabel: "Shop Field Testers",
    link: "/category/multimeters-and-field-testers",
  },
  {
    path: "power-supplies-and-electronic-loads",
    heading: "Not Sure Which Model Fits?",
    highlight: "We'll Help You Choose.",
    text: "Tell us what you need to measure and we'll suggest the right instrument and send a quote.",
    buttonLabel: "Ask Our Team",
    link: "/contact",
  },
];

function fallbackSlides(categories) {
  const withPhoto = categories.filter((c) => c.image);
  return FALLBACK_SLIDES.map((s, i) => {
    const cat =
      withPhoto.find((c) => c.href === `/category/${s.path}`) ?? withPhoto[i];
    return { ...s, id: `fallback-${i}`, product: cat?.image ?? null };
  });
}

export default async function Home() {
  const [banners, categories, brands, latest, best] = await Promise.all([
    getHomeBanners(),
    getHomeCategories(),
    getStoreBrands(),
    listProducts(LATEST),
    listProducts(BEST_SELLERS),
  ]);
  const slides = banners.length > 0 ? banners : fallbackSlides(categories);
  const bestSellers = best.items;
  const products = latest.items.slice(0, 8);
  // The category with the most products (and a photo) gets the feature panel.
  const featured = categories
    .filter((c) => c.image)
    .sort((a, b) => b.count - a.count)[0];
  const stats = [
    { value: `${latest.total}+`, label: "Instruments" },
    { value: brands.length, label: "Leading Brands" },
    { value: categories.length, label: "Categories" },
    { value: "Pan-India", label: "Delivery" },
  ];
  const whatsapp = site.whatsapp ? `https://wa.me/${site.whatsapp}` : null;

  return (
    <div className="bg-surface-container-low">
      <HeroSlider slides={slides} />

      {/* Numbers card, under the hero's wave. */}
      <div className="relative z-30 max-w-7xl mx-auto px-page-margin pt-gutter-sm">
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-xl bg-outline-variant/70 border border-outline-variant/60 shadow-[0_20px_50px_-20px_rgba(0,55,64,0.35)]">
          {stats.map((s) => (
            <div
              key={s.label}
              className="bg-surface flex flex-col items-center justify-center text-center gap-1 px-gutter-md py-gutter-lg"
            >
              <dt className="order-2 font-label text-label-sm uppercase tracking-[0.16em] text-on-surface-variant">
                {s.label}
              </dt>
              <dd className="order-1 font-display font-bold text-3xl lg:text-4xl text-primary tabular-nums">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {categories.length > 0 && (
        <section
          id="categories"
          className="max-w-7xl mx-auto px-page-margin pt-20 pb-section scroll-mt-24"
        >
          <SectionHeading
            eyebrow="Explore the Range"
            title="Shop by Category"
            text="Every instrument we stock, sorted the way engineers look for them."
            link={{ href: "/products", label: "View All Products" }}
          />
          <Carousel
            label="Categories"
            itemClass="w-1/2 sm:w-1/3 lg:w-1/5 xl:w-1/6"
          >
            {categories.map((c) => (
              <Link
                key={c.id}
                href={c.href}
                className="group flex flex-col gap-gutter-sm"
              >
                <div className="relative aspect-square rounded-xl bg-surface border border-outline-variant/60 overflow-hidden flex items-center justify-center p-gutter-lg transition-all duration-300 group-hover:shadow-[0_18px_40px_-18px_rgba(0,55,64,0.45)] group-hover:-translate-y-1 group-hover:border-secondary/50">
                  {c.image ? (
                    // biome-ignore lint/performance/noImgElement: Cloudinary-resized image
                    <img
                      src={imageUrl(c.image, 400)}
                      alt=""
                      loading="lazy"
                      className="w-full h-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <Icon name="category" size={48} className="text-outline" />
                  )}
                </div>
                <div className="flex flex-col gap-0.5 px-gutter-xs text-center">
                  <h3 className="font-title text-title-md text-on-surface group-hover:text-secondary transition-colors text-balance">
                    {c.name}
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {c.count} {c.count === 1 ? "product" : "products"}
                  </p>
                </div>
              </Link>
            ))}
          </Carousel>
        </section>
      )}

      {brands.length > 0 && (
        <section className="bg-surface border-y border-outline-variant/60 py-section">
          <div className="max-w-7xl mx-auto px-page-margin">
            <SectionHeading
              eyebrow="Our Brands"
              title="Shop by Brand"
              text="Instruments from the makers labs rely on."
            />
            <ul className="flex flex-wrap justify-center gap-x-gutter-xl gap-y-gutter-lg lg:gap-x-20">
              {brands.map((b) => (
                <li key={b.id}>
                  <Link
                    href={`/products?brand=${b.slug}`}
                    className="group flex flex-col items-center gap-gutter-md"
                  >
                    <span className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-surface-container-low ring-1 ring-outline-variant flex items-center justify-center p-gutter-lg transition-all duration-300 group-hover:ring-2 group-hover:ring-secondary group-hover:shadow-[0_18px_40px_-18px_rgba(185,81,24,0.5)]">
                      {b.logo ? (
                        // biome-ignore lint/performance/noImgElement: Cloudinary-resized logo
                        <img
                          src={imageUrl(b.logo, 300)}
                          alt=""
                          loading="lazy"
                          className="max-h-14 w-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <span className="font-display font-bold text-3xl tracking-wide text-primary">
                          {b.name}
                        </span>
                      )}
                    </span>
                    <span className="flex flex-col items-center gap-0.5">
                      {/* Without a logo the circle already shows the name. */}
                      {b.logo && (
                        <span className="font-title text-title-lg text-on-surface">
                          {b.name}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 font-label text-label-sm uppercase tracking-[0.16em] text-secondary">
                        Shop
                        <Icon
                          name="arrow_forward"
                          size={14}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <Marquee />

      {/* Expert help band. */}
      <section className="max-w-7xl mx-auto px-page-margin py-section">
        <div className="relative isolate overflow-hidden rounded-2xl bg-primary text-on-primary px-gutter-lg py-gutter-xl sm:px-12 sm:py-14 grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl items-center">
          <div className="absolute -z-10 -right-20 -top-32 w-[480px] h-[480px] rounded-full bg-white/5" />
          <div className="absolute -z-10 right-40 -bottom-40 w-[360px] h-[360px] rounded-full bg-secondary/25 blur-3xl" />
          <div className="flex flex-col items-start gap-gutter-md">
            <span className="font-label text-label-lg uppercase tracking-[0.18em] text-tertiary">
              Not sure where to start?
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl leading-tight text-white text-balance">
              Talk to us before you buy.
            </h2>
            <p className="font-body text-base leading-relaxed text-white/80 max-w-md text-pretty">
              Tell us what you need to measure. We&apos;ll suggest the right
              model and send you a quote with GST.
            </p>
            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <Link
                href="/contact"
                className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-secondary text-on-secondary font-label text-label-lg uppercase tracking-wider shadow-lg shadow-black/20 hover:brightness-110 transition"
              >
                Ask an Expert
                <Icon name="arrow_forward" size={18} />
              </Link>
              {whatsapp && (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-full border border-white/40 text-white font-label text-label-lg uppercase tracking-wider hover:bg-white hover:text-primary transition-colors"
                >
                  <Icon name="chat" size={18} />
                  WhatsApp Us
                </a>
              )}
            </div>
          </div>
          {bestSellers.length > 0 && (
            <div className="hidden lg:flex items-end justify-center gap-gutter-md">
              {bestSellers
                .filter((p) => p.image)
                .slice(0, 3)
                .map((p, i) => (
                  <div
                    key={p.id}
                    className={`bg-surface rounded-xl p-gutter-md shadow-2xl shadow-black/30 ${
                      i === 1 ? "w-52 h-52 -mb-4" : "w-40 h-40 rotate-[-4deg]"
                    } ${i === 2 ? "rotate-[4deg]" : ""}`}
                  >
                    {/* biome-ignore lint/performance/noImgElement: Cloudinary-resized image */}
                    <img
                      src={imageUrl(p.image, 400)}
                      alt=""
                      loading="lazy"
                      className="w-full h-full object-contain"
                    />
                  </div>
                ))}
            </div>
          )}
        </div>
      </section>

      {bestSellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-page-margin pb-section">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            {featured && (
              <Link
                href={featured.href}
                className="group lg:col-span-4 relative isolate overflow-hidden rounded-2xl bg-surface-container-high min-h-[360px] p-gutter-xl flex flex-col justify-between gap-gutter-lg"
              >
                <div className="absolute -z-10 -right-16 -bottom-16 w-72 h-72 rounded-full bg-surface/60" />
                <div className="flex flex-col items-start gap-gutter-sm">
                  <span className="font-label text-label-sm uppercase tracking-[0.18em] text-secondary">
                    Featured Category
                  </span>
                  <h2 className="font-display font-bold text-3xl leading-tight text-primary text-balance">
                    {featured.name}
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {featured.count} instruments to choose from.
                  </p>
                </div>
                {featured.image && (
                  // biome-ignore lint/performance/noImgElement: Cloudinary-resized image
                  <img
                    src={imageUrl(featured.image, 600)}
                    alt=""
                    loading="lazy"
                    className="self-center max-h-48 w-auto object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <span className="self-start inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider group-hover:bg-secondary transition-colors">
                  Explore
                  <Icon name="arrow_forward" size={18} />
                </span>
              </Link>
            )}
            <div
              className={`${featured ? "lg:col-span-8" : "lg:col-span-12"} rounded-2xl bg-surface border border-outline-variant/60 p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg`}
            >
              <div className="flex flex-wrap items-end justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm uppercase tracking-[0.18em] text-secondary">
                    Customer Favourites
                  </span>
                  <h2 className="font-display font-bold text-3xl text-on-surface">
                    Best Sellers
                  </h2>
                </div>
              </div>
              <Carousel
                label="Best sellers"
                itemClass={`w-full sm:w-1/2 ${featured ? "xl:w-1/3" : "lg:w-1/4"}`}
              >
                {bestSellers.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </Carousel>
            </div>
          </div>
        </section>
      )}

      {/* Orange value strip. */}
      <section className="max-w-7xl mx-auto px-page-margin pb-section">
        <ul className="rounded-2xl bg-secondary text-on-secondary grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg px-gutter-lg py-gutter-xl sm:px-gutter-xl shadow-[0_20px_50px_-24px_rgba(185,81,24,0.7)]">
          {VALUES.map((v) => (
            <li key={v.title} className="flex items-center gap-gutter-md">
              <span className="w-12 h-12 shrink-0 rounded-full border border-white/40 flex items-center justify-center">
                <Icon name={v.icon} size={24} />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="font-title text-title-md text-white">
                  {v.title}
                </span>
                <span className="font-body text-body-sm text-white/85">
                  {v.text}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {products.length > 0 && (
        <section className="bg-surface border-y border-outline-variant/60 py-section">
          <div className="max-w-7xl mx-auto px-page-margin">
            <SectionHeading
              eyebrow="Just In"
              title="Latest Products"
              text="Recently added to the store."
              link={{ href: "/products?sort=newest", label: "View All" }}
            />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm sm:gap-gutter-md items-stretch">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Closing panels. */}
      <section className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        <div className="relative isolate overflow-hidden rounded-2xl bg-surface-container-high p-gutter-xl sm:p-12 flex flex-col items-start gap-gutter-md">
          <Icon
            name="apartment"
            size={160}
            className="absolute -z-10 -right-6 -bottom-8 text-surface/70"
          />
          <span className="font-label text-label-sm uppercase tracking-[0.18em] text-secondary">
            Labs, Colleges &amp; Industry
          </span>
          <h2 className="font-display font-bold text-3xl leading-tight text-primary text-balance">
            Bulk &amp; institutional orders
          </h2>
          <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-on-surface-variant">
            {[
              "Quotes for several units or a full lab",
              "GST invoice with your GSTIN",
              "Help matching models to your syllabus or tests",
            ].map((t) => (
              <li key={t} className="flex items-center gap-gutter-sm">
                <Icon
                  name="check_circle"
                  size={18}
                  className="text-secondary"
                />
                {t}
              </li>
            ))}
          </ul>
          <Link
            href="/contact"
            className="mt-gutter-xs inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider hover:bg-secondary transition-colors"
          >
            Request a Quote
            <Icon name="arrow_forward" size={18} />
          </Link>
        </div>
        <div className="relative isolate overflow-hidden rounded-2xl bg-primary-container p-gutter-xl sm:p-12 flex flex-col items-start gap-gutter-md">
          <Icon
            name="compare"
            size={160}
            className="absolute -z-10 -right-6 -bottom-8 text-surface/60"
          />
          <span className="font-label text-label-sm uppercase tracking-[0.18em] text-secondary">
            Choose with Confidence
          </span>
          <h2 className="font-display font-bold text-3xl leading-tight text-primary text-balance">
            Compare side by side
          </h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-sm text-pretty">
            Tap Compare on any product, then see their prices and models next to
            each other.
          </p>
          <Link
            href="/products"
            className="mt-gutter-xs inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-full border border-primary text-primary font-label text-label-lg uppercase tracking-wider hover:bg-primary hover:text-on-primary transition-colors"
          >
            Start Browsing
            <Icon name="arrow_forward" size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}

function SectionHeading({ eyebrow, title, text, link }) {
  return (
    <div className="flex flex-col items-center text-center gap-gutter-xs mb-gutter-xl">
      <span className="inline-flex items-center gap-gutter-sm font-label text-label-sm uppercase tracking-[0.2em] text-secondary">
        <span className="h-px w-6 bg-secondary/60" />
        {eyebrow}
        <span className="h-px w-6 bg-secondary/60" />
      </span>
      <h2 className="font-display font-bold text-3xl sm:text-4xl text-on-surface">
        {title}
      </h2>
      {text && (
        <p className="font-body text-body-md text-on-surface-variant max-w-xl text-pretty">
          {text}
        </p>
      )}
      {link && (
        <Link
          href={link.href}
          className="group mt-gutter-xs inline-flex items-center gap-gutter-xs font-label text-label-lg uppercase tracking-wider text-primary hover:text-secondary"
        >
          {link.label}
          <Icon
            name="arrow_forward"
            size={18}
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>
      )}
    </div>
  );
}
