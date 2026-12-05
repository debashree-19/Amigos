import Link from "next/link";
import ProductCard from "@/components/shop/ProductCard";
import Icon from "@/components/ui/Icon";
import { site } from "@/config/site";
import { imageUrl } from "@/lib/image-url";
import {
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

const TRUST = [
  {
    icon: "receipt_long",
    title: "GST Tax Invoice",
    text: "With every order, with your GSTIN for input tax credit.",
  },
  {
    icon: "inventory_2",
    title: "Genuine Instruments",
    text: "Sourced for Indian labs, industry and education.",
  },
  {
    icon: "local_shipping",
    title: "Shipping Across India",
    text: "Packed securely and dispatched from Ambala, Haryana.",
  },
];

export default async function Home() {
  const [categories, brands, latest, best] = await Promise.all([
    getHomeCategories(),
    getStoreBrands(),
    listProducts(LATEST),
    listProducts(BEST_SELLERS),
  ]);
  const bestSellers = best.items;
  const products = latest.items.slice(0, 8);
  // Hero photos: one product photo from each of the first four categories.
  const heroPhotos = categories
    .filter((c) => c.image)
    .slice(0, 4)
    .map((c) => ({ url: c.image, name: c.name, href: c.href }));

  return (
    <>
      <section className="bg-primary text-on-primary border-b-4 border-secondary">
        <div className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 items-center gap-gutter-xl">
          <div className="lg:col-span-6 flex flex-col items-start gap-gutter-md">
            {brands.length > 0 && (
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-secondary text-on-secondary font-label text-label-sm">
                {brands.map((b) => b.name).join(" · ")}
              </span>
            )}
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-primary text-balance">
              Test &amp; Measurement Instruments for Every Lab
            </h1>
            <p className="font-body text-body-md text-primary-container max-w-prose text-pretty">
              {site.description} Every order comes with a GST tax invoice.
            </p>
            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 shadow-md"
              >
                Shop Instruments
              </Link>
              <a
                href="#categories"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded border border-tertiary text-tertiary font-label text-label-lg hover:bg-tertiary hover:text-on-tertiary transition-colors"
              >
                Browse Categories
              </a>
            </div>
          </div>
          {heroPhotos.length > 0 && (
            <div className="lg:col-span-6 grid grid-cols-2 gap-gutter-md">
              {heroPhotos.map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  className="group rounded-lg border-2 border-secondary bg-surface p-gutter-md flex flex-col items-center gap-gutter-xs shadow-lg"
                >
                  {/* biome-ignore lint/performance/noImgElement: Cloudinary-resized image */}
                  <img
                    src={imageUrl(p.url, 400)}
                    alt=""
                    className="h-28 lg:h-36 w-full object-contain group-hover:scale-105 transition-transform"
                  />
                  <span className="font-label text-label-sm text-primary text-center">
                    {p.name}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {categories.length > 0 && (
        <section
          id="categories"
          className="max-w-7xl mx-auto px-page-margin py-section scroll-mt-gutter-xl"
        >
          <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg text-on-surface">
                Browse Categories
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Find the right instrument in one click.
              </p>
            </div>
            <Link
              href="/products"
              className="font-label text-label-lg text-secondary hover:underline inline-flex items-center gap-gutter-xs"
            >
              View All Products
              <Icon name="arrow_forward" className="text-title-md" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-gutter-md items-stretch">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={c.href}
                className="h-full bg-surface border border-outline-variant rounded p-gutter-md flex flex-col items-center text-center gap-gutter-sm transition-colors hover:border-secondary hover:bg-surface-container-low"
              >
                <div className="w-full aspect-square rounded-sm bg-surface-container-low overflow-hidden flex items-center justify-center p-gutter-xs">
                  {c.image ? (
                    // biome-ignore lint/performance/noImgElement: Cloudinary-resized image
                    <img
                      src={imageUrl(c.image, 400)}
                      alt=""
                      loading="lazy"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <Icon
                      name="category"
                      className="text-display-lg text-outline"
                    />
                  )}
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-on-surface">
                    {c.name}
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {c.count} {c.count === 1 ? "product" : "products"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {brands.length > 0 && (
        <section className="bg-secondary-container border-y border-outline-variant py-section">
          <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg text-on-secondary-container">
                Shop by Brand
              </h2>
              <p className="font-body text-body-md text-on-secondary-container">
                Instruments from the makers labs rely on.
              </p>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg">
              {brands.map((b) => (
                <li key={b.id}>
                  <Link
                    href={`/products?brand=${b.slug}`}
                    className="h-full bg-surface border-2 border-secondary rounded-md p-gutter-lg flex items-center justify-between gap-gutter-md shadow-md hover:bg-surface-container-low"
                  >
                    {b.logo ? (
                      // biome-ignore lint/performance/noImgElement: Cloudinary-resized logo
                      <img
                        src={imageUrl(b.logo, 400)}
                        alt={b.name}
                        className="h-12 max-w-[60%] object-contain"
                      />
                    ) : (
                      <span className="font-display text-headline-lg text-primary">
                        {b.name}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-secondary">
                      Shop {b.name}
                      <Icon name="arrow_forward" className="text-title-md" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {bestSellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-page-margin py-section">
          <div className="flex flex-col gap-gutter-xs mb-gutter-lg">
            <h2 className="font-headline text-headline-lg text-on-surface">
              Best Sellers
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              The instruments our customers buy most.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            {bestSellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section className="max-w-7xl mx-auto px-page-margin py-section">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg text-on-surface">
                Latest Products
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Recently added to the store.
              </p>
            </div>
            <Link
              href="/products?sort=newest"
              className="font-label text-label-lg text-secondary hover:underline inline-flex items-center gap-gutter-xs"
            >
              View All
              <Icon name="arrow_forward" className="text-title-md" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <section className="bg-surface-container-low border-t border-outline-variant py-section">
        <ul className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          {TRUST.map((t) => (
            <li
              key={t.title}
              className="flex items-start gap-gutter-md bg-surface border border-outline-variant rounded-md p-gutter-lg"
            >
              <span className="w-12 h-12 shrink-0 rounded-full bg-secondary-container text-secondary flex items-center justify-center">
                <Icon name={t.icon} className="text-headline-md" />
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-lg text-primary">
                  {t.title}
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {t.text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
