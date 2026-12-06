import Link from "next/link";
import { site } from "@/config/site";

// The Amigos logo. `variant="wordmark"` is the slim one for the header;
// `"full"` is the stacked one with the globe, for the footer. The artwork is
// dark green and orange, so on the dark footer it sits on a white card.
const VARIANTS = {
  wordmark: { src: "/logo/amigos-wordmark.webp", w: 720, h: 174 },
  full: { src: "/logo/amigos-logo.webp", w: 720, h: 473 },
};

export default function Logo({ variant = "wordmark", className = "h-10" }) {
  const v = VARIANTS[variant];
  return (
    <Link
      href="/"
      className="flex items-center shrink-0"
      aria-label={`${site.name} home`}
    >
      {/* biome-ignore lint/performance/noImgElement: static logo artwork, already resized */}
      <img
        src={v.src}
        width={v.w}
        height={v.h}
        alt={site.legalName}
        className={`w-auto ${className}`}
      />
    </Link>
  );
}
