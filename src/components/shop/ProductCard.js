import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { formatInr } from "@/lib/format";
import { imageUrl } from "@/lib/image-url";
import CompareButton from "./compare/CompareButton";

// One product in a listing. `product` comes from listProducts().
export default function ProductCard({ product: p }) {
  const href = `/products/${p.slug}`;
  return (
    <article className="group h-full bg-surface border border-outline-variant rounded p-gutter-md flex flex-col justify-between gap-gutter-sm hover:border-secondary transition-colors shadow-sm">
      <Link href={href} className="flex flex-col gap-gutter-sm">
        <div className="relative aspect-square w-full rounded-sm bg-surface-container-low flex items-center justify-center p-gutter-xs overflow-hidden">
          {p.image ? (
            // biome-ignore lint/performance/noImgElement: Cloudinary-resized image
            <img
              src={imageUrl(p.image, 400)}
              alt={p.imageAlt}
              loading="lazy"
              className="w-full h-full object-contain group-hover:scale-105 transition-transform"
            />
          ) : (
            <Icon name="image" className="text-display-lg text-outline" />
          )}
          {!p.inStock && (
            <span className="absolute top-1 left-1 px-gutter-xs py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label text-label-sm">
              Out of stock
            </span>
          )}
        </div>
        <header className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-md text-primary">
            {p.brand}
            {p.modelCount === 1 && p.firstSku ? ` · ${p.firstSku}` : ""}
          </span>
          <h3 className="font-title text-title-md text-on-surface group-hover:text-secondary line-clamp-2">
            {p.title}
          </h3>
          {p.modelCount > 1 && (
            <p className="font-body text-body-sm text-on-surface-variant">
              {p.modelCount} models
            </p>
          )}
        </header>
      </Link>
      <CompareButton
        item={{
          id: p.id,
          slug: p.slug,
          title: p.title,
          image: p.image,
          categoryId: p.topCategory.id,
          categoryName: p.topCategory.name,
        }}
      />
      <footer className="flex items-center justify-between gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
        <span className="font-title text-title-md text-secondary tabular-nums">
          {p.maxPrice > p.minPrice && (
            <span className="font-body text-body-sm text-on-surface-variant">
              From{" "}
            </span>
          )}
          {formatInr(p.minPrice)}
        </span>
        <Link
          href={href}
          className="px-gutter-sm py-gutter-xs rounded-sm bg-secondary text-on-secondary font-label text-label-sm hover:opacity-90"
          aria-label={`View ${p.title}`}
        >
          View
        </Link>
      </footer>
    </article>
  );
}
