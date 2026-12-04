// Copies product photos and descriptions from the brands' official product
// pages (each product's sourceUrl) into the store, unchanged.
//
//   npm run import:content -- [--dry-run] [--brand=rigol|hioki|owon] [--slug=<slug>] [--limit=N] [--force] [--concurrency=4]
//
// --dry-run  fetch and extract only; writes previews to .cache/content-preview/, saves nothing
// --force    also redo products that already have images or a description
//
// Pages are cached in .cache/content/, so re-runs do not fetch them again.
// Images are copied to Cloudinary; the store never links to the brands' servers.
// A report of every product is written to .cache/content-report.json.

import crypto from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import mongoose from "mongoose";
import { destroyImages, uploadImageBuffer } from "../src/lib/cloudinary.js";
import { connectDB } from "../src/lib/db.js";
import { sanitizeDescription } from "../src/lib/sanitize-description.js";
import Product from "../src/models/Product.js";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  }),
);
const DRY = Boolean(args["dry-run"]);
const PAGE_DELAY_MS = 2000;
const CONCURRENCY = Number(args.concurrency ?? 4); // products worked on at once
const CACHE = path.resolve(".cache/content");
const PREVIEW = path.resolve(".cache/content-preview");
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
mkdirSync(CACHE, { recursive: true });
if (DRY) mkdirSync(PREVIEW, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const brandOf = (url) =>
  url.includes("rigol.com")
    ? "rigol"
    : url.includes("hioki.com")
      ? "hioki"
      : url.includes("owon.com")
        ? "owon"
        : null;

async function fetchPage(url) {
  const file = path.join(
    CACHE,
    `${crypto.createHash("sha1").update(url).digest("hex")}.html`,
  );
  if (existsSync(file)) return readFileSync(file, "utf8");
  await sleep(PAGE_DELAY_MS);
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`Page returned ${res.status}`);
  const html = await res.text();
  writeFileSync(file, html);
  return html;
}

// Download an image and copy it to Cloudinary; errors name the image.
async function copyImage(url, fileName) {
  try {
    return await uploadImageBuffer(await fetchImage(url), fileName, "products");
  } catch (err) {
    throw new Error(`${err.message} (${url})`);
  }
}

async function fetchImage(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`Image ${url} returned ${res.status}`);
  const type = res.headers.get("content-type") ?? "";
  if (!type.startsWith("image/"))
    throw new Error(`Not an image: ${url} (${type})`);
  return Buffer.from(await res.arrayBuffer());
}

// Absolute https URL for an image or link on the page (OWON uses backslashes).
const absolute = (src, pageUrl) => {
  if (!src) return null;
  try {
    return new URL(src.trim().replace(/\\/g, "/"), pageUrl).href.replace(
      /^http:/,
      "https:",
    );
  } catch {
    return null;
  }
};
// The brand's own content images only: no icons, and nothing from other sites
// (e.g. App Store badges).
const siteOf = (url) => brandOf(new URL(url).hostname); // owon.com.hk counts as OWON
const usableImage = (url, pageUrl) =>
  url &&
  siteOf(url) === siteOf(pageUrl) &&
  !/\.(svg|gif)(\?|$)/i.test(url) &&
  !/\/(themes|img)\//i.test(new URL(url).pathname);
const unique = (list) => [...new Set(list.filter(Boolean))];

// Returns { gallery: [image URLs], html: description fragment with absolute image URLs }.
function extract(brand, html, pageUrl) {
  const $ = cheerio.load(html);
  $("script, style, noscript, svg, form, iframe").remove();
  const srcOf = (el) => absolute($(el).attr("src"), pageUrl);
  const usable = (url) => usableImage(url, pageUrl);
  const absolutize = ($frag) => {
    $frag.find("img").each((_, img) => {
      const src = srcOf(img);
      if (usable(src)) $(img).attr("src", src);
      else $(img).remove();
    });
    $frag.find("a").each((_, a) => {
      const href = absolute($(a).attr("href"), pageUrl);
      if (href?.startsWith("https://")) $(a).attr("href", href);
      else $(a).replaceWith($(a).contents());
    });
    return $frag;
  };

  if (brand === "rigol") {
    const gallery = unique(
      $(".product_gallery img").toArray().map(srcOf),
    ).filter(usable);
    const parts = [];
    const intro = $(".product_content .product_text").first();
    if (intro.length) parts.push(`<p>${intro.html()}</p>`);
    const overview = $(".product_tab-plane").first();
    const heading = overview.find(".info_heading_title").first().text().trim();
    if (heading)
      parts.push(`<h2>${cheerio.load("")("<div>").text(heading).html()}</h2>`);
    overview.find(".about_grid").each((_, grid) => {
      const $g = absolutize($(grid));
      const title = $g.find(".about_title").first().text().trim();
      const text = $g.find(".about_text").first().html() ?? "";
      const img = $g.find(".about_visual-wrap img").first().attr("src");
      if (title)
        parts.push(`<h3>${cheerio.load("")("<div>").text(title).html()}</h3>`);
      parts.push(text);
      if (img) parts.push(`<p><img src="${img}" alt=""></p>`);
    });
    return { gallery, html: parts.join("\n") };
  }

  if (brand === "hioki") {
    const gallery = unique(
      $(".unique-item-01 .js-view-list img").toArray().map(srcOf),
    ).filter(usable);
    const parts = [];
    const tagline = $(".unique-item-01 p.txt-01").first();
    if (tagline.text().trim())
      parts.push(`<p><strong>${tagline.html()}</strong></p>`);
    for (const id of ["#overview", "#specifications"]) {
      const $s = $(id).first().clone();
      $s.find(".link-bnr-02, .js-toggle-ui button").remove();
      parts.push(absolutize($s).html() ?? "");
    }
    return { gallery, html: parts.join("\n") };
  }

  if (brand === "owon") {
    const gallery = unique($("#preview img").toArray().map(srcOf)).filter(
      usable,
    );
    const parts = [];
    const bullets = $(".pcon_info").first();
    if (bullets.text().trim()) parts.push(absolutize(bullets.clone()).html());
    const details = $(".pinfo").first().clone();
    // OWON's own sales line ("We are known as one of world's leading China manufacturers…"),
    // left out by the client's decision; it is not part of the product description.
    details
      .find("p")
      .filter((_, p) => /leading China manufacturers/i.test($(p).text()))
      .remove();
    parts.push(absolutize(details).html() ?? "");
    return { gallery, html: parts.join("\n") };
  }
  throw new Error(`No extractor for ${brand}`);
}

async function main() {
  await connectDB();
  const query = { sourceUrl: { $nin: [null, ""] } };
  if (args.slug) query.slug = args.slug;
  if (!args.force) {
    query["images.0"] = { $exists: false };
    query.$or = [
      { description: null },
      { description: "" },
      { description: { $exists: false } },
    ];
  }
  let products = await Product.find(query)
    .sort({ slug: 1 })
    .select("title slug sourceUrl images contentImages description");
  if (args.brand)
    products = products.filter((p) => brandOf(p.sourceUrl) === args.brand);
  if (args.limit) products = products.slice(0, Number(args.limit));
  console.log(
    `${products.length} product(s) to do${DRY ? " (dry run: nothing is saved)" : ""}`,
  );

  const report = [];
  let done = 0;
  let next = 0;
  const worker = async () => {
    while (next < products.length) {
      const product = products[next++];
      const brand = brandOf(product.sourceUrl);
      const row = { slug: product.slug, url: product.sourceUrl, brand };
      try {
        if (!brand) throw new Error("Unknown website");
        const page = await fetchPage(product.sourceUrl);
        const { gallery, html } = extract(brand, page, product.sourceUrl);
        const $d = cheerio.load(html, null, false);
        const inlineImages = unique(
          $d("img")
            .toArray()
            .map((i) => $d(i).attr("src")),
        );
        row.gallery = gallery.length;
        row.contentImages = inlineImages.length;

        if (DRY) {
          const preview = sanitizeDescription(html, {
            allowExternalImages: true,
          });
          row.descriptionChars = preview.length;
          writeFileSync(
            path.join(PREVIEW, `${product.slug}.html`),
            `<!doctype html><meta charset="utf-8"><title>${product.slug}</title><style>body{font-family:sans-serif;max-width:960px;margin:2rem auto}img{max-width:100%}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:4px}</style>` +
              `<h1>${product.title}</h1><p><a href="${product.sourceUrl}">${product.sourceUrl}</a></p>` +
              `<h2>Gallery (${gallery.length})</h2>${gallery.map((g) => `<img src="${g}" style="max-width:200px">`).join("")}<hr>${preview}`,
          );
        } else {
          const uploaded = [];
          try {
            // An image that cannot be copied is skipped and listed in the
            // report, to be uploaded by hand; the rest of the product is saved.
            row.failedImages = [];
            const tryCopy = (src, fileName) =>
              copyImage(src, fileName).catch((err) => {
                row.failedImages.push(err.message);
                return null;
              });
            const images = [];
            for (const [i, src] of gallery.entries()) {
              const img = await tryCopy(src, `${product.slug}-${i + 1}`);
              if (!img) continue;
              uploaded.push(img.publicId);
              images.push({ ...img, alt: product.title });
            }
            const contentImages = [];
            for (const src of inlineImages) {
              // Left out of the description if it fails (only our own images survive).
              const img = await tryCopy(
                src,
                path.basename(new URL(src).pathname),
              );
              if (!img) continue;
              uploaded.push(img.publicId);
              contentImages.push(img);
              $d("img")
                .filter((_, el) => $d(el).attr("src") === src)
                .attr("src", img.url);
            }
            const description = sanitizeDescription($d.html());
            if (!description && images.length === 0)
              throw new Error("Nothing found on the page");

            const old = [...product.images, ...product.contentImages].map(
              (i) => i.publicId,
            );
            product.images = images;
            product.contentImages = contentImages;
            product.description = description;
            await product.save();
            if (args.force) await destroyImages(old);
            row.descriptionChars = description.length;
          } catch (err) {
            await destroyImages(uploaded); // nothing half-done is left in Cloudinary
            throw err;
          }
        }
        row.ok = true;
      } catch (err) {
        row.ok = false;
        row.error = err.message;
      }
      report.push(row);
      done++;
      console.log(
        `[${done}/${products.length}] ${row.ok ? "ok  " : "FAIL"} ${product.slug}` +
          (row.ok
            ? ` — ${row.gallery} photo(s), ${row.contentImages} description image(s), ${row.descriptionChars} chars` +
              (row.failedImages?.length
                ? `\n      ${row.failedImages.length} image(s) skipped:\n      ${row.failedImages.join("\n      ")}`
                : "")
            : ` — ${row.error}`),
      );
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  writeFileSync(
    path.resolve(".cache/content-report.json"),
    JSON.stringify(report, null, 2),
  );
  const failed = report.filter((r) => !r.ok);
  const empty = report.filter(
    (r) => r.ok && (r.gallery === 0 || r.descriptionChars < 50),
  );
  console.log(
    `\nDone: ${report.length - failed.length} ok, ${failed.length} failed, ${empty.length} with no photos or a very short description.`,
  );
  console.log(
    "Report: .cache/content-report.json" +
      (DRY ? " · Previews: .cache/content-preview/" : ""),
  );
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
