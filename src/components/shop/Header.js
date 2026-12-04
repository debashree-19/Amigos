import Link from "next/link";
import { Suspense } from "react";
import Icon from "@/components/ui/Icon";
import { site } from "@/config/site";
import { getActiveBrandNames, getNavCategories } from "@/lib/catalog";
import CategoryMegaMenu from "./CategoryMegaMenu";
import HeaderAccount, {
  LoggedOutLinks,
  MobileAccount,
  MobileLoggedOut,
} from "./HeaderAccount";
import Logo from "./Logo";
import MainNav from "./MainNav";
import MobileMenu from "./MobileMenu";
import SearchBar from "./SearchBar";

const iconButton =
  "relative inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline-variant bg-surface text-on-surface hover:border-secondary hover:text-secondary transition-colors";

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

      <header className="bg-surface border-b border-outline-variant sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-md grid grid-cols-12 items-center gap-gutter-md">
          <div className="col-span-6 lg:col-span-3 flex items-center gap-gutter-sm">
            <MobileMenu
              categories={categories}
              account={
                <Suspense fallback={<MobileLoggedOut />}>
                  <MobileAccount />
                </Suspense>
              }
            />
            <Logo />
          </div>
          <div className="col-span-12 lg:col-span-6 order-3 lg:order-2">
            <SearchBar />
          </div>
          <div className="col-span-6 lg:col-span-3 order-2 lg:order-3 flex items-center justify-end gap-gutter-md">
            <Suspense fallback={<LoggedOutLinks />}>
              <HeaderAccount />
            </Suspense>
            <Link href="/cart" aria-label="Cart" className={iconButton}>
              <Icon name="shopping_bag" className="text-title-lg" />
            </Link>
          </div>
        </div>

        <nav
          aria-label="Main"
          className="hidden lg:block bg-surface-container-low border-t border-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-page-margin py-gutter-sm flex items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-lg">
              <CategoryMegaMenu categories={categories} />
              <MainNav categories={categories} />
            </div>
            {brands.length > 0 && (
              <span className="hidden xl:inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-tertiary text-on-tertiary font-label text-label-sm">
                <Icon name="verified" className="text-body-md" />
                Distributor of {brands.join(" · ")}
              </span>
            )}
          </div>
        </nav>
      </header>
    </>
  );
}
