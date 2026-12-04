# Amigos Global Solutions: Production E-commerce Plan

## Context

Amigos Global Solutions (Ambala, Haryana, est. 2022) distributes **RIGOL, HIOKI and OWON** test and measurement instruments and wants a production online store with:

- a storefront
- Razorpay payments
- user and admin roles
- an admin panel to manage products, categories (with images), users, orders and blogs.

What exists today:

- **Next.js 16.4.6 + React 19 + Tailwind 4 + Biome.** [page.js](src/app/page.js) is a placeholder and [layout.js](src/app/layout.js) still uses the default Geist fonts. Next 16 has breaking changes: `proxy.js` replaces `middleware`. Read `node_modules/next/dist/docs/` before using each API, as [AGENTS.md](AGENTS.md) requires.
- **Storefront designs:** [design/](design/) has 14 static HTML pages, desktop and mobile. They use Tailwind CDN, Material Symbols and the tokens in [rigol_india_store_design_system.md](design/rigol_india_store_design_system.md): green `#003740`, orange `#B95118`, yellow `#EAB308`, and the fonts Afacad Flux, Instrument Sans and Source Code Pro.
- **Admin design:** the screenshots in [Admin design/](Admin%20design/) set the layout. It has a green sidebar with Dashboard, Category, Products, Users, Orders, Blogs and Logout; we drop Banners/Home Slides. It also has stat cards, filterable tables, a status dropdown and invoice download.
- **Catalog data:** `../Amigos_Product_Categories_OWON_HIOKI_RIGOL.xlsx` has:
  - **Category Tree:** 150 categories (13 first-level, 38 second-level, 99 third-level), with slugs.
  - **Products:** 412 series, each with brand, models, short description, Active/Obsolete status and source URL.
  - **SKU List:** 755 models.
  - It has **no prices, stock or images.**

Decisions confirmed with the user:

- **Designs set the look only.** The HTML designs give the colours, typography and component style. Their menus, links and page content are not the full spec; navigation and content follow this plan.
- **Stack:** MongoDB Atlas + Mongoose, Auth.js, Cloudinary.
- **Pricing:** price is set per model (SKU) and the site is buy-only, so models without a price are hidden.
- **Payments:** Razorpay only.
- **Images:** uploaded by the admin.

Assumptions to confirm during build:

1. **Rebranding.** All "RIGOL India Store" text, RIGOL's Bangalore address and contacts in the designs become Amigos branding and Amigos details. The site must not present itself as RIGOL. Brand logos are used only if Amigos is authorised to use them.
2. **Admin look.** The admin keeps the screenshot layout but uses the Amigos design tokens, not the green and cream of the reference project.
3. **Legal entity.** Confirmed: Amigos Global Solutions Private Limited, Building No. 527, Shakti Nagar, Ambala City 134003, Haryana; GSTIN 06ABECA5424C1Z6. Kept in `src/config/site.js`.
4. **Obsolete products** are imported as disabled.

## Navigation

**Top navbar:** Home · Products ▾ · About Us · Contact Us · Chamber · Learning Center. Search, Login/Account and the Cart badge sit in the header row above it, in the design's style.

- **Products ▾** is a dropdown of the 13 first-level categories. Each one links to its category page, and the last item, "All Products", goes to `/products`.
- **About Us** (`/about`) and **Contact Us** (`/contact`) are content pages. Contact has the Amigos address, phone, email and WhatsApp, plus an enquiry form that emails the admin.
- **Chamber** (`/chamber`) is a content page. It starts as a placeholder and its content comes later.
- **Learning Center** (`/learning-center`, articles at `/learning-center/[slug]`) works exactly like the Blog: articles with a title, cover image, excerpt and rich text, managed from its own admin tab.
- On mobile everything moves into a hamburger drawer, and Products expands into its categories.

**"Shop by Categories" menu** (the button beside the navbar, as in the design): a mega-menu of the **first and second levels**.

- The left column lists the 13 first-level categories. Hovering or tapping one shows its second-level categories as links.
- Third-level categories are not in the menu. They appear as filter chips on the category page.
- The menu is built from the Category collection, so categories the admin adds, edits or disables appear or disappear automatically. Categories with no visible products are hidden.

The 13 first-level categories and their second-level categories, from the Excel:

| First level | Second level |
|---|---|
| Oscilloscopes | Benchtop · Handheld · PC/USB · Tablet Oscilloscopes |
| Probes & Sensors | Current Probes & Sensors · Non-Contact Sensors · Oscilloscope Probes |
| Signal Generators | Function/Arbitrary Waveform Generators · RF Signal Generators |
| Spectrum & Network Analyzers | Modular Instruments · Spectrum Analyzers · Vector Network Analyzers |
| Power Supplies & Electronic Loads | DC Electronic Loads · DC Power Supplies |
| Multimeters & Field Testers | Benchtop DMMs · Cable & Network Testers · Clamp Meters · Earth/Phase/Voltage Testers · Handheld DMMs · Insulation Testers |
| Power Meters & Power Quality | Power Analyzers & Power Meters · Power Quality & Energy Loggers |
| Data Acquisition & Data Loggers | Data Acquisition Systems · Data Loggers · Memory Recorders |
| Component & Battery Testing | Battery Testers · LCR Meters & Impedance Analyzers · Resistance Meters · Super Megohmmeters & Electrometers |
| Electrical Safety Testing | Hipot & Insulation Testers · Motor & Winding Testers |
| Environmental & Thermal Instruments | Light & Air Flow · Temperature & Thermal Imaging |
| PCB & Board Testing | Bare Board Testing · Board Test Software · Populated Board Testing |
| Software, IoT & Specialized Systems | Advanced Analysis Systems · IoT & Connectivity |

**Category page** (`/category/[...slug]`): a breadcrumb, child categories shown as tiles or chips (second level on a first-level page, third level on a second-level page), the filters below, sort and pagination.

## Filters

Filters run on `/products`, every category page and `/search`. They sit in a left sidebar on desktop and a "Filters" bottom sheet on mobile.

- **The filters:**
  - **Category:** the child categories of the current one, with product counts.
  - **Brand:** RIGOL, HIOKI, OWON, with counts.
  - **Price range:** min and max inputs plus a slider, using the lowest variant price.
  - **Availability:** in stock only.
  - **Spec filters**, per category, e.g. Bandwidth, Channels or Sample Rate for oscilloscopes. They come from the category's spec fields (see Compare). Numbers get range or bucket filters, text gets checkboxes.
- **Sort:** Relevance (search only), Price low to high, Price high to low, Newest, Popularity (salesCount).
- **Behaviour:**
  - Active filters show as removable chips with a "Clear all" button.
  - Filters are kept in the URL (`?brand=rigol&minPrice=…&ch=4`), so filtered pages can be shared and bookmarked and the Back button works.
  - Results are worked out on the server with a MongoDB aggregation, which also returns the facet counts. Only visible products are counted.
- **Search:** a MongoDB text index on title, models (SKUs), brand and category names; suggestions appear in the header search as you type.

## Compare

- A "Compare" checkbox or button on product cards and product pages adds the product to a compare tray. Up to **4 products** fit, and the tray sticks to the bottom of the screen with thumbnails, a Remove button for each and a "Compare now" button.
- The tray is stored in localStorage, so it survives page loads and works without logging in.
- **Compare page** (`/compare?ids=…`):
  - Products sit side by side in columns. Fixed rows: image, name, brand, category, price (or price range), available models, stock status, and Add to Cart for each model.
  - Then one row per spec field. "Highlight differences" and "Hide identical rows" toggles help scan it.
  - The URL can be shared. Disabled or hidden products drop out automatically.
- **Same category only:** products must share a first-level category to be compared, because comparing an oscilloscope with a clamp meter means nothing. Adding one from a different category asks whether to replace the tray.
- **Spec fields** make compare and spec filters line up.
  - A **Category** can define `specFields[] {key, label, unit, type: number|text, filterable}`, for example Oscilloscopes → bandwidth (MHz), channels, sample rate (GSa/s), memory depth, display size.
  - Products below that category fill those fields in the admin product form, plus free-form extra specs if needed.
  - The Excel has no specs, so the admin enters spec values per product. Until then, compare shows the fixed rows only.

## Architecture

```
src/
  app/
    (shop)/          home, category, product, search, cart, checkout, order, account, blog, policy pages
    (auth)/          login, register, forgot/reset password
    admin/           layout with sidebar, plus dashboard, categories, products, coupons, users, orders, learning center, blogs, pages
    api/             auth, checkout, coupons/validate, payments/verify, webhooks/razorpay, upload signature, invoice PDF
  components/ui|shop|admin
  lib/               db.js, auth.js, razorpay.js, gst.js, coupons.js, catalog-query.js (filters + facets), cloudinary.js, email.js, validators (zod)
  models/            User, Category, Brand, Product, Order, Coupon, CouponRedemption, Blog, Page, Counter
  proxy.js           route gate for /admin and /account (UX only, not the security boundary)
scripts/             import-catalog.mjs, create-admin.mjs
```

- **Data reads:** Server Components read straight from Mongoose. Catalog pages are cached and revalidated after admin edits.
- **Mutations:** admin changes go through Server Actions. Each action starts with `requireAdmin()` and validates its input with zod. `proxy.js` alone is not trusted.
- **Money:** stored as whole paise and always recomputed on the server.

### Data model (Mongo)

- **User:** name, email (unique), passwordHash (bcrypt), role `user|admin`, phone, addresses[], isBlocked, emailVerified.
- **Brand:** OWON, HIOKI, RIGOL; slug and logo.
- **Category:** name, slug, `parent`, `level` (1 to 3), `path` (e.g. `oscilloscopes/benchtop-oscilloscopes`), image {url, publicId}, sortOrder, isActive, **specFields[]** {key, label, unit, type, filterable}. Products inherit spec fields from all the categories above them.
- **Product (series):**
  - title, slug, brand, category (deepest level), ancestors[], shortDescription, description, **specs** {key: value} for the category spec fields plus extraSpecs[{label, value}], images[{url, publicId, alt}]
  - minPrice and inStock are derived from the variants and stored, so filtering and sorting stay fast.
  - **isEnabled** (the admin on/off switch), isObsolete (set by the import), sourceUrl, seo, salesCount
  - **variants[]** {sku, price, mrp, stock, gstRate (default 18), hsn, isEnabled}
  - **Visible on the storefront only if all of these hold:**
    - the product `isEnabled`
    - its category, and every category above it, `isActive`
    - at least one variant is enabled and has price > 0
  - The same rule applies to listings, search, product pages, the sitemap and checkout, so a disabled product can't be bought even from an old cart or a direct link.
- **Order:**
  - orderNumber; user; item snapshots {product, sku, title, image, unitPrice, qty, gstRate}
  - shipping and billing address, optional GSTIN and company
  - amounts {subtotal, discount, taxable, cgst, sgst, igst, shipping, total}
  - coupon snapshot {code, type, value, discount}
  - payment {razorpayOrderId, paymentId, status}
  - status `pending_payment → paid → processing → shipped → delivered | cancelled | refunded`
  - statusHistory[], invoiceNumber
- **Blog** (articles for both Blog and Learning Center): section `blog|learning-center`, title, slug, cover, excerpt, content, status, publishedAt.
- **Page:** slug (`about`, `contact`, `chamber`), title, content, images. The admin can fill these in later without a code change.
- **Coupon:**
  - code (unique, stored uppercase), description, type `percent|fixed`, value, maxDiscount (cap for percent), minOrderValue
  - startsAt, expiresAt, usageLimit (total), perUserLimit, usedCount
  - appliesTo `all|categories|brands|products` + ids[], firstOrderOnly, isEnabled
- **CouponRedemption:** coupon, user, order, discount, createdAt. Used to enforce per-user limits and show coupon history.
- **Counter:** sequential order and invoice numbers per financial year.

### Key business logic

- **GST** (`lib/gst.js`):
  - Prices are shown GST-inclusive, matching the "GST Included" summary in the design.
  - The tax is split as CGST+SGST when the ship-to state is Haryana and as IGST otherwise.
  - Invoices show HSN codes, the Amigos GSTIN and the buyer's GSTIN if given.
- **Checkout and Razorpay:**
  1. `POST /api/checkout` reloads the cart items from the database, checks price, stock and visibility, computes GST and shipping, saves the Order as `pending_payment`, creates the Razorpay order and returns its id.
  2. The client opens Razorpay Checkout. On success it calls `POST /api/payments/verify`, which checks the HMAC-SHA256 signature.
  3. The order is marked paid and stock is decremented with a conditional update (`stock >= qty`). Then the confirmation email is sent.
  4. `POST /api/webhooks/razorpay` checks the raw-body signature and handles `payment.captured`, `payment.failed` and `refund.processed`. It is idempotent, so it also catches payments whose browser was closed before step 2.
  5. If stock ran out by payment time, the order is flagged for the admin to refund.
  6. Unpaid orders older than 30 minutes are expired.
- **Coupons** (`lib/coupons.js`):
  - **Where:** an "Apply coupon" box in the cart and in checkout. One coupon per order. It shows the discount line or a clear reason it failed: expired, minimum order not met, not valid for these items, already used, or limit reached.
  - **Validation** happens on the server: enabled; inside the date window; under the total and per-user limits; minimum order met; first-order rule if set.
  - **Discount size:** a percent coupon applies to eligible items only (matching category, brand or product) and stops at maxDiscount. A fixed coupon never exceeds the eligible subtotal.
  - **GST:** prices include GST, so the discount comes off the GST-inclusive price and the tax is worked out again from the lower amount. The invoice shows the discount line.
  - **Recheck at order time:** `POST /api/checkout` checks the coupon again and stores a snapshot on the Order.
  - **Counting a use:** `usedCount` goes up and a CouponRedemption is written **only when payment succeeds**. This is one atomic conditional update that checks `usedCount < usageLimit`, so failed or abandoned payments don't use up a coupon. If the limit was hit in the meantime, the order is flagged for the admin.
- **Cart:** guests keep the cart in localStorage. Login is required at checkout, and the cart is saved to the user's account on login.
- **Deleting:**
  - A category with children or products cannot be deleted; the admin must move them first.
  - A product that appears in orders is archived instead of deleted.
  - Deleting a product or category also removes its Cloudinary images.
- **Auth:**
  - Auth.js with email/password credentials, JWT sessions and the role stored in the token. Compatibility with Next 16.4 gets checked at install; Better Auth is the fallback.
  - Includes logout, password reset and email verification by email (Resend or SMTP) and login rate limiting.
  - The first admin is created only with `scripts/create-admin.mjs`. Admins can promote other users from the Users tab.

## Phases

Each phase is one reviewable step: I build it, you check it on `localhost`, then we move on.

**Phase 0: Foundation**
- Port the design tokens into the Tailwind 4 `@theme` in [globals.css](src/app/globals.css) and load the three fonts with `next/font` in [layout.js](src/app/layout.js). Add Material Symbols.
- Build the shared Header and Footer. The Header has a utility bar; the navbar (Home · Products ▾ · About Us · Contact Us · Chamber · Learning Center); the Shop by Categories mega-menu of first and second levels; search; account; and the cart badge. Also build the UI primitives: Button, Input, Badge, Toggle, Table, Modal, Pagination.
- Set up `lib/db.js` (cached connection), the models, `.env.example` and zod.

**Phase 1: Catalog import**
- `scripts/import-catalog.mjs`, using SheetJS. It reads Brands, then the 3-level Category Tree, then Products, then SKU List as variants with no price. Upserts are keyed on slug and sku, so it can be re-run safely. Every product is imported disabled; obsolete ones also get `isObsolete: true`.
- `scripts/create-admin.mjs`.

**Phase 2: Auth and roles**
- Login, register, forgot and reset password, and logout.
- `proxy.js` gating plus the `requireAdmin` and `requireUser` helpers.

**Phase 3: Admin panel** (`/admin`, admins only)
- **Dashboard:** welcome banner; Total Users, Orders, Products and Categories; revenue; recent orders; low-stock list.
- **Category:** a list as a tree; add and edit with name, parent, slug, image, sort order and an enable/disable switch; delete with guards.
- **Products:**
  - A list with Category and Subcategory filters, a Brand filter, an **Enabled/Disabled/All** filter, search, image thumbnails and price shown as a range.
  - **Enable/disable switch** on every row, which takes effect on the storefront at once. Bulk enable and disable work on rows picked with the checkboxes. Each row also shows a "Not visible" hint with the reason, such as no price, category disabled or product disabled.
  - Add and edit cover details, brand, category picker, specs, description, multiple images (signed Cloudinary upload, reorder, delete), an Enabled switch and a variants table (SKU, price, MRP, stock, GST, HSN, enabled). Delete is also here.
  - Imported products start **disabled**. The admin enables each one once its price and images are ready.
  - **Bulk price and stock upload (XLSX/CSV keyed by SKU).** This is needed because buy-only means about 755 models need prices before they appear.
- **Coupons** (a new sidebar tab):
  - List with code, type and value, validity dates, used/limit, an enable switch and status (Active, Scheduled, Expired, Disabled).
  - Add and edit every coupon field, with pickers for categories, brands and products. Delete is allowed only if the coupon was never used; otherwise disable it.
  - A usage view lists the orders that used each coupon and the total discount given.
- **Category spec fields:** in the category form, add, reorder and remove spec fields (label, unit, number or text, filterable). The product form then shows these fields to fill in.
- **Users:** list and search; change role; block and unblock.
- **Orders:** list and search; a status dropdown that writes to statusHistory; an order detail page; invoice PDF download.
- **Learning Center:** list; add and edit with cover image and rich text; publish or draft. Same editor as Blogs, sitting just above it in the sidebar.
- **Blogs:** list; add and edit with cover image and rich text; publish or draft.
- Admin is responsive, following [rigol_india_store_admin_panel_mobile.html](design/rigol_india_store_admin_panel_mobile.html).

**Phase 4: Storefront browsing.** Each page is built from its design, with the mobile design as the responsive layout.

| Route | Design |
|---|---|
| `/` | home / home_mobile |
| `/products` (all), `/category/[...slug]`, `/search` | product_catalog / catalog_mobile (child-category chips, brand, price and in-stock filters, sort, pagination) |
| `/products/[slug]` | product_detail / detail_mobile (variant selector, specs, images, Add to Compare) |
| `/compare` | no design; built from the design system (table, cards, buttons) |

- Filter sidebar and bottom sheet, sort, URL-synced filter state and facet counts.
- Compare tray and compare page.

**Phase 5: Cart, checkout and orders**
- `/cart` and `/checkout`, based on the 3-step cart_checkout design: Cart, Shipping and GST, Payment. Only Razorpay is offered.
- `/order/[id]` uses the order_confirmation design. `/account` and `/account/orders/[id]` use the account_order_history design.
- An Apply Coupon box in the cart and checkout, with the discount line shown in the order summary, order confirmation and invoice.
- Razorpay order creation, payment verification and webhook.
- Emails: order confirmation and status updates.
- GST tax invoice PDF using `@react-pdf/renderer`.

**Phase 6: Content, legal and SEO**
- Blog list and detail pages, and Learning Center list and detail pages (`/learning-center`, `/learning-center/[slug]`), built from the same components.
- `/about`, `/contact` (with the enquiry form) and `/chamber` (a placeholder for now), all from the Page collection.
- A **Pages** item in the admin to edit About, Contact and Chamber. It's a small editor so the Chamber content can be added later without code.
- Shipping, Returns and Refunds, Privacy and Terms pages. Razorpay needs these before it activates a live account.
- Per-page metadata, `sitemap.xml`, `robots.txt`, Product JSON-LD and 404/500 pages.

**Phase 7: Hardening and launch**
- Security headers, rate limits, `next/image` remotePatterns for Cloudinary and Biome clean.
- Atlas backups; Razorpay live keys and webhook; domain and SSL.
- Deploy to Vercel or Hostinger Node.js.

## What you'll need to provide

- **Accounts:** MongoDB Atlas, Cloudinary, Razorpay (test keys now, KYC for live), an email provider (Resend or SMTP) and a domain.
- **Business details:** Amigos logo, phone, email, shipping charges and free-shipping threshold, and policy texts (I can draft them).
- **Prices and stock per SKU,** using the bulk upload template, and product images.

## Verification

- **Each phase:** `npm run lint` (Biome) and `npm run build` pass. Then walk through the pages in the dev server, desktop and mobile widths, against the matching design file.
- **Import:** all counts match the Excel (150 categories, 412 products, 755 SKUs; the 6 SKUs entered as "—" get generated codes), and a second run creates no duplicates.
- **Roles:** as a normal user, `/admin` and the admin Server Actions are refused, including when called directly. As admin, all tabs work.
- **Admin CRUD:** create, edit and delete a category and a product with images, and confirm the Cloudinary assets are removed. A bulk price upload followed by enabling the products makes them appear on the storefront.
- **Enable/disable:**
  - Turning a product off removes it from listings, search, its product page (404), the sitemap and checkout, including when it is already in a cart.
  - Turning a category off hides that category and all its products.
- **Navigation:**
  - The navbar shows Home, Products, About Us, Contact Us, Chamber and Learning Center; the Products dropdown lists the first-level categories.
  - The Shop by Categories menu shows first and second levels.
  - A category added in the admin appears in both menus.
  - Everything works in the mobile drawer.
- **Payments (Razorpay test mode):**
  - A successful payment marks the order paid, decrements stock, sends the email and produces an invoice with correct CGST/SGST for a Haryana address and IGST for another state.
  - A failed or abandoned payment leaves stock unchanged.
  - A replayed webhook does nothing.
  - A tampered signature is rejected.
- **Filters:**
  - Brand, price, stock and spec filters combine correctly and their counts match the results.
  - The URL round-trips: reloading or sharing gives the same results.
  - Hidden products never appear or get counted.
- **Compare:**
  - Add up to 4 products from one category; a 5th is blocked; a product from a different category asks before replacing.
  - Spec rows line up, and "highlight differences" works.
  - A product disabled after adding drops out.
- **Coupons:**
  - Percent and fixed coupons work, including the cap, minimum order and category/brand limits.
  - Expired, future, disabled and over-limit codes are rejected with the right message.
  - The per-user limit holds.
  - A failed payment doesn't use up a coupon.
  - Two buyers racing for the last use: only one gets it.
  - GST and the invoice reflect the discount.
- **Unit tests (Vitest):**
  - `lib/gst.js` totals and rounding.
  - `lib/coupons.js`: eligibility, cap and rounding cases.
  - Razorpay signature verification.
