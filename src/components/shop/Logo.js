import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { site } from "@/config/site";

// Text logo until Amigos supplies artwork.
export default function Logo({ inverted = false }) {
  return (
    <Link
      href="/"
      className="flex items-center gap-gutter-sm"
      aria-label={`${site.name} home`}
    >
      <span className="w-10 h-10 rounded bg-secondary flex items-center justify-center shrink-0 shadow-sm">
        <Icon
          name="electric_bolt"
          className="text-on-secondary text-headline-md"
        />
      </span>
      <span className="flex flex-col">
        <span
          className={`font-headline text-headline-md tracking-tight leading-none ${inverted ? "text-on-primary" : "text-primary"}`}
        >
          {site.name}
        </span>
        <span
          className={`font-label text-label-sm uppercase tracking-wider ${inverted ? "text-primary-container" : "text-secondary"}`}
        >
          Global Solutions
        </span>
      </span>
    </Link>
  );
}
