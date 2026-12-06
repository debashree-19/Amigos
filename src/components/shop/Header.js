import Link from "next/link";
import { Suspense } from "react";
import CartLink from "@/components/shop/cart/CartLink";
import { site } from "@/config/site";
import { getActiveBrandNames, getNavCategories } from "@/lib/catalog";
import CategoryMegaMenu from "./CategoryMegaMenu";
import HeaderAccount, {
  LoggedOutLinks,
  MobileAccount,
  MobileLoggedOut,
} from "./HeaderAccount";
import HeaderShell from "./HeaderShell";
import Logo from "./Logo";
import MainNav from "./MainNav";
import MobileMenu from "./MobileMenu";
import SearchToggle from "./SearchToggle";

const iconButton =
  "relative inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline-variant bg-white/70 text-on-surface hover:border-secondary hover:text-secondary hover:bg-white transition-colors";

export default async function Header() {
  const [categories, brands] = await Promise.all([
    getNavCategories(),
    getActiveBrandNames(),
  ]);
  const freeShipping = site.freeShippingThresholdInr > 0;

  return (
    <>
      {/* Utility bar */}
      <div className="bg-primary text-on-primary border-b-2 border-secondary">
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-xs flex flex-wrap items-center justify-between gap-gutter-sm">
          <p className="font-body text-body-sm">
            <span className="inline-block w-2 h-2 rounded-full bg-secondary mr-gutter-xs align-middle" />
            {freeShipping
              ? `Free insured shipping on orders above ₹${site.freeShippingThresholdInr.toLocaleString("en-IN")} · `
              : ""}
            GST tax invoice with every order
            {brands.length > 0 && (
              <span className="hidden md:inline">
                {" "}
                · Distributor of {brands.join(" · ")}
              </span>
            )}
          </p>
          <div className="hidden sm:flex items-center gap-gutter-md font-label text-label-sm">
            <Link
              href="/contact"
              className="hover:text-tertiary transition-colors"
            >
              Support
            </Link>
            <span className="opacity-40" aria-hidden="true">
              |
            </span>
            <Link
              href="/about"
              className="hover:text-tertiary transition-colors"
            >
              About {site.name}
            </Link>
          </div>
        </div>
      </div>

      <HeaderShell>
        <div className="flex items-center gap-gutter-sm">
          <MobileMenu
            categories={categories}
            account={
              <Suspense fallback={<MobileLoggedOut />}>
                <MobileAccount />
              </Suspense>
            }
          />
          <Logo className="h-8 sm:h-10" />
        </div>

        <nav
          aria-label="Main"
          className="hidden xl:flex items-center gap-gutter-xl"
        >
          <CategoryMegaMenu categories={categories} />
          <MainNav categories={categories} />
        </nav>

        <div className="flex items-center justify-end gap-gutter-sm sm:gap-gutter-md">
          <SearchToggle className={iconButton} />
          <Suspense fallback={<LoggedOutLinks />}>
            <HeaderAccount />
          </Suspense>
          <CartLink className={iconButton} />
        </div>
      </HeaderShell>
      {/* The navbar floats over the page; this keeps the content clear of it. */}
      <div aria-hidden="true" className="h-(--header-h)" />
    </>
  );
}
