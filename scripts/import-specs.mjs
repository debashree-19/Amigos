// Imports technical specifications from the brands' official pages into each
// series' spec sheet: its models, grouped spec rows (one column per model),
// key specs for the Models table and a datasheet link.
//
//   npm run import:specs -- [--dry-run] [--brand=rigol|hioki|owon] [--slug=<slug>] [--limit=N] [--force]
//
// --dry-run  parse only; writes previews to .cache/specs-preview/, saves nothing
// --force    also redo series that already have a spec sheet (replaces admin edits)
//
// HIOKI, OWON: the spec tables on the product's own page (sourceUrl).
// RIGOL: rigol.com loads its model specs encrypted, so the key specs come from
//   RIGOL's North America site (rigolna.com), matched to our series by model
//   numbers. RIGOL probe pages give each probe's one-line description.
// HIOKI descriptions were imported with these same tables in them; the tables
//   moved into the spec sheet (and the heading above each) are taken out of the
//   description. Originals are kept in .cache/specs-description-backup.json.
// Brand prices are never imported, and models, prices and stock are not touched.
//
// Pages are cached in .cache/content/ (shared with import:content).
// A report of every series is written to .cache/specs-report.json.

import crypto from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db.js";
import { sanitizeDescription } from "../src/lib/sanitize-description.js";
import { compactSheet, MAX_SHEET, normModel } from "../src/lib/spec-sheet.js";
import Product from "../src/models/Product.js";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  }),
);
const DRY = Boolean(args["dry-run"]);
const PAGE_DELAY_MS = 2000;
const CACHE = path.resolve(".cache/content");
const PREVIEW = path.resolve(".cache/specs-preview");
const BACKUP = path.resolve(".cache/specs-description-backup.json");
const REPORT = path.resolve(".cache/specs-report.json");
const RIGOL_NA = "https://www.rigolna.com";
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
const squash = (s) => String(s ?? "").replace(/\s+/g, "");
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );

async function fetchPage(url) {
  const file = path.join(
    CACHE,
    `${crypto.createHash("sha1").update(url).digest("hex")}.html`,
  );
  if (existsSync(file)) return readFileSync(file, "utf8");
  await sleep(PAGE_DELAY_MS);
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${url} returned ${res.status}`);
  const html = await res.text();
  writeFileSync(file, html);
  return html;
}

// ---------- Reading HTML tables ----------

const cellText = ($, el) => {
  const $c = $(el).clone();
  $c.find("br").replaceWith(" ");
  $c.find("script, style, button").remove();
  return $c
    .text()
    .replace(/：/g, ": ")
    .replace(/，/g, ", ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_SHEET.text);
};

// The table as a full grid: grid[row][col] is the cell covering that spot, so
// merged cells (colspan/rowspan) appear in every spot they cover.
function toGrid($, table) {
  const grid = [];
  $(table)
    .find("tr")
    .filter((_, tr) => $(tr).closest("table")[0] === table)
    .each((r, tr) => {
      grid[r] ??= [];
      let col = 0;
      $(tr)
        .children("th, td")
        .each((_, el) => {
          while (grid[r][col]) col++;
          const cs = Math.min(
            50,
            Math.max(1, Number($(el).attr("colspan")) || 1),
          );
          const rs = Math.min(
            50,
            Math.max(1, Number($(el).attr("rowspan")) || 1),
          );
          const cell = { text: cellText($, el), th: el.tagName === "th" };
          for (let i = 0; i < rs; i++) {
            grid[r + i] ??= [];
            for (let j = 0; j < cs; j++) grid[r + i][col + j] = cell;
          }
          col += cs;
        });
    });
  return grid.filter((row) => row?.length);
}

const distinct = (row) => row.filter((c, i) => c && row.indexOf(c) === i);
const joinLabels = (cells) =>
  cells
    .map((c) => c.text)
    .filter((t, i, all) => t && all.indexOf(t) === i)
    .join(" – ");

// A spec table: a header row of model names (its first cell empty or "Model")
// then label/value rows, or, without that header, label/value rows for one
// model (several value cells are then ranges or settings and are joined).
// A header row of column names that are not model numbers (no digits, e.g.
// "Range | Resolution | Accuracy") names each value instead.
// A row of one spanning cell starts a group.
function readTable(grid) {
  const first = grid[0]?.[0];
  const head = grid[0] ? distinct(grid[0]) : [];
  const isHeader =
    first &&
    head.length >= 2 &&
    (first.text === "" || /^models?(\s*(no\.?|name))?$/i.test(first.text));
  let labelCols = 1;
  let columns = null;
  let body = grid;
  if (isHeader) {
    labelCols = grid[0].filter((c) => c === first).length;
    columns = [];
    grid[0].forEach((c, col) => {
      if (col >= labelCols && c && !columns.some((m) => m.cell === c))
        columns.push({ name: c.text, col, cell: c });
    });
    body = grid.slice(1);
  }
  const hasModels =
    columns &&
    columns.filter((m) => /\d/.test(m.name)).length * 2 >= columns.length;
  const groups = [{ title: "", rows: [] }];
  for (const row of body) {
    const cells = distinct(row);
    if (cells.length === 0) continue;
    if (cells.length === 1) {
      if (cells[0].text) groups.push({ title: cells[0].text, rows: [] });
      continue;
    }
    let label;
    let values;
    if (hasModels) {
      label = joinLabels(distinct(row.slice(0, labelCols)));
      values = columns.map((m) => row[m.col]?.text ?? "");
    } else if (columns) {
      label = joinLabels(distinct(row.slice(0, labelCols)));
      const parts = distinct(columns.map((m) => row[m.col]).filter(Boolean));
      values = [
        parts.length === 1
          ? parts[0].text
          : columns
              .filter((m) => row[m.col]?.text && row[m.col].text !== "/")
              .map((m) => `${m.name}: ${row[m.col].text}`)
              .join(" · "),
      ];
    } else {
      let n = 0;
      while (n < cells.length - 1 && cells[n].th) n++;
      n = Math.max(1, n);
      label = joinLabels(cells.slice(0, n));
      values = [
        cells
          .slice(n)
          .map((c) => c.text)
          .filter(Boolean)
          .join(" / "),
      ];
    }
    groups.at(-1).rows.push({ label, values, key: false });
  }
  return {
    models: hasModels ? columns.map((m) => m.name).filter(Boolean) : null,
    groups: groups.filter((g) => g.rows.length),
  };
}

// The nearest heading above an element, if no other table sits between them.
function headingBefore($, el) {
  let node = $(el);
  for (let depth = 0; depth < 6 && node.length; depth++) {
    for (const sib of node.prevAll().toArray()) {
      const $s = $(sib);
      if ($s.is("h1,h2,h3,h4,h5,h6")) return cellText($, sib);
      if ($s.is("table") || $s.find("table").length) return "";
      const h = $s.find("h1,h2,h3,h4,h5,h6").last();
      if (h.length) return cellText($, h[0]);
    }
    node = node.parent();
  }
  return "";
}

// Puts several tables' groups into one sheet. The first table with model
// columns sets the models; other tables either have the same models or are
// shared by all of them.
function buildSheet(tables) {
  const main = tables.find((t) => t.models?.length);
  const models = main?.models ?? [];
  const sameModels = (list) =>
    list?.length === models.length &&
    list.every((m, i) => normModel(m) === normModel(models[i]));
  const groups = [];
  for (const t of tables) {
    const aligned = !t.models || sameModels(t.models);
    t.groups.forEach((g, i) => {
      groups.push({
        title: g.title || (i === 0 ? t.heading : "") || "",
        rows: g.rows.map((r) => ({
          ...r,
          values: aligned ? r.values : [r.values.filter(Boolean).join(" / ")],
        })),
      });
    });
  }
  return {
    models: models.map((name) => ({ name, description: "" })),
    groups,
  };
}

// Key specs (columns of the Models table): the rows that differ between
// models, or the first few rows when every model shares the sheet.
function markKeys(sheet) {
  const rows = sheet.groups.flatMap((g) => g.rows);
  const differ = rows.filter((r) => new Set(r.values).size > 1);
  const keys = (
    sheet.models.length > 1 && differ.length ? differ : rows
  ).filter((r, i, all) => all.findIndex((x) => x.label === r.label) === i);
  for (const r of keys.slice(0, sheet.models.length > 1 ? 5 : 4)) r.key = true;
  return sheet;
}

// Keeps a sheet within the limits the admin form accepts.
function limitSheet(sheet, notes) {
  if (sheet.models.length > MAX_SHEET.models) {
    notes.push(`models cut to ${MAX_SHEET.models}`);
    sheet.models = sheet.models.slice(0, MAX_SHEET.models);
    for (const g of sheet.groups)
      for (const r of g.rows)
        if (r.values.length > 1) r.values = r.values.slice(0, MAX_SHEET.models);
  }
  if (sheet.groups.length > MAX_SHEET.groups) {
    notes.push(`groups cut to ${MAX_SHEET.groups}`);
    sheet.groups = sheet.groups.slice(0, MAX_SHEET.groups);
  }
  let left = MAX_SHEET.rows;
  for (const g of sheet.groups) {
    if (g.rows.length > left) notes.push(`rows cut to ${MAX_SHEET.rows}`);
    g.rows = g.rows.slice(0, Math.max(0, left));
    left -= g.rows.length;
  }
  sheet.groups = sheet.groups.filter((g) => g.rows.length);
  return sheet;
}

// ---------- Brands ----------

function fromHioki(html) {
  const $ = cheerio.load(html);
  const tables = $("[id^=tablefield-wrapper] table")
    .toArray()
    .map((t) => ({ heading: headingBefore($, t), ...readTable(toGrid($, t)) }));
  const sheet = buildSheet(tables);
  // "Model No. (Order Code)": model -> one-line description.
  const overview = $("#overview table").first();
  const descriptions = overview.length
    ? toGrid($, overview[0])
        .map((row) => distinct(row))
        .filter((cells) => cells.length >= 2 && cells[0].text)
        .map((cells) => ({
          name: cells[0].text,
          description: cells
            .slice(1)
            .map((c) => c.text)
            .filter(Boolean)
            .join(" / "),
        }))
    : [];
  if (sheet.models.length) {
    for (const m of sheet.models)
      m.description =
        descriptions.find((d) => normModel(d.name) === normModel(m.name))
          ?.description ?? "";
  } else {
    sheet.models = descriptions;
  }
  // Text of every table that now lives in the sheet, to take out of the description.
  const moved = [
    ...$("[id^=tablefield-wrapper] table").toArray(),
    ...overview.toArray(),
  ].map((t) => squash($(t).text()));
  return { sheet: markKeys(sheet), datasheetUrl: "", moved };
}

function fromOwon(html) {
  const $ = cheerio.load(html);
  const tables = $("table")
    .toArray()
    .filter(
      (t) =>
        !$(t).closest("#feedbackForm, form").length &&
        $(t).find("tr").length >= 2,
    )
    // OWON tables have no headings of their own (the one above is the page title).
    .map((t) => ({ heading: "", ...readTable(toGrid($, t)) }));
  const datasheetUrl =
    $("a[href*='/specifications/'][href$='.pdf']").first().attr("href") ?? "";
  return {
    sheet: markKeys(buildSheet(tables)),
    datasheetUrl: datasheetUrl.replace(/^http:/, "https:"),
    moved: [],
  };
}

// RIGOL probe pages list every probe of a kind with a one-line description.
function fromRigolProbes(html, product) {
  const $ = cheerio.load(html);
  const ours = new Set(product.variants.map((v) => normModel(v.sku)));
  const models = [];
  $("table").each((_, t) => {
    const grid = toGrid($, t);
    const head = grid[0]?.map((c) => c?.text) ?? [];
    const di = head.findIndex((h) => /^description$/i.test(h));
    if (!/^model$/i.test(head[0] ?? "") || di < 0) return;
    for (const row of grid.slice(1)) {
      const name = row[0]?.text;
      if (
        name &&
        ours.has(normModel(name)) &&
        !models.some((m) => m.name === name)
      )
        models.push({ name, description: row[di]?.text ?? "" });
    }
  });
  return { sheet: { models, groups: [] }, datasheetUrl: "", moved: [] };
}

// RIGOL North America series pages: a Models table (one row per model, key
// specs as columns) and a datasheet link. Read once and matched by model numbers.
let rigolNa = null;
async function rigolNaSeries() {
  if (rigolNa) return rigolNa;
  const sitemap = await fetchPage(`${RIGOL_NA}/sitemap.xml`);
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1])
    .filter((u) =>
      /^https:\/\/www\.rigolna\.com\/products\/[^/#]+\/[^/#]+\/?$/.test(u),
    );
  rigolNa = [];
  for (const url of urls) {
    try {
      const $ = cheerio.load(await fetchPage(url));
      const table = $("table")
        .toArray()
        .find((t) => {
          const head = $(t).find("tr").first().children().toArray();
          return (
            /^model$/i.test(cellText($, head[0])) &&
            !head.some((c) => /description/i.test(cellText($, c)))
          );
        });
      if (!table) continue;
      const grid = toGrid($, table);
      const head = grid[0];
      const cols = head
        .map((c, i) => ({ label: c?.text ?? "", i }))
        .filter((c, i) => i > 0 && c.label && !/price/i.test(c.label))
        .filter(
          (c, i, all) => all.findIndex((x) => head[x.i] === head[c.i]) === i,
        );
      const rows = grid.slice(1).filter((r) => r[0]?.text);
      rigolNa.push({
        url,
        models: rows.map((r) => r[0].text),
        rows: cols.map((c) => ({
          label: c.label,
          values: rows.map((r) => r[c.i]?.text ?? ""),
          key: true,
        })),
        datasheetUrl:
          $(
            "#manual-datasheets a[href$='.pdf'], #manual-datasheets a[href*='.pdf']",
          )
            .first()
            .attr("href") ?? "",
      });
    } catch (err) {
      console.warn(`  RIGOL NA page skipped: ${err.message}`);
    }
  }
  return rigolNa;
}

async function fromRigol(html, product) {
  if (product.sourceUrl.includes("/probes/"))
    return fromRigolProbes(html, product);
  const ours = new Set(product.variants.map((v) => normModel(v.sku)));
  let best = null;
  let bestHits = 0;
  for (const s of await rigolNaSeries()) {
    const hits = s.models.filter((m) => ours.has(normModel(m))).length;
    if (hits > bestHits) [best, bestHits] = [s, hits];
  }
  if (!best)
    return { sheet: { models: [], groups: [] }, datasheetUrl: "", moved: [] };
  return {
    sheet: {
      models: best.models.map((name) => ({ name, description: "" })),
      groups: [{ title: "Key Specifications", rows: best.rows }],
    },
    datasheetUrl: best.datasheetUrl,
    moved: [],
    source: best.url,
  };
}

// Takes the tables now in the spec sheet (and the heading just above each)
// out of a description; everything else is kept.
function trimDescription(html, moved) {
  if (!html || !moved.length) return html;
  const $ = cheerio.load(html, null, false);
  const wanted = new Set(moved);
  let removed = 0;
  $("table").each((_, t) => {
    if (!wanted.has(squash($(t).text()))) return;
    let prev = $(t).prev();
    while (
      prev.length &&
      (prev.is("br") || (!prev.text().trim() && !prev.find("img").length))
    ) {
      const before = prev.prev();
      prev.remove();
      prev = before;
    }
    if (prev.is("h1,h2,h3,h4,h5,h6")) prev.remove();
    $(t).remove();
    removed++;
  });
  if (!removed) return html;
  $.root()
    .children()
    .each((_, el) => {
      const $e = $(el);
      if (!$e.is("img, br, hr") && !$e.text().trim() && !$e.find("img").length)
        $e.remove();
    });
  return sanitizeDescription($.html());
}

// ---------- Preview ----------

function previewHtml(product, sheet, extra) {
  const n = Math.max(1, sheet.models.length);
  const rowsHtml = sheet.groups
    .map(
      (g) =>
        (g.title
          ? `<tr><th colspan="${n + 1}" class="g">${esc(g.title)}</th></tr>`
          : "") +
        g.rows
          .map(
            (r) =>
              `<tr${r.key ? ' class="k"' : ""}><th>${esc(r.label)}</th>${
                r.values.length === 1
                  ? `<td colspan="${n}">${esc(r.values[0])}</td>`
                  : r.values.map((v) => `<td>${esc(v)}</td>`).join("")
              }</tr>`,
          )
          .join(""),
    )
    .join("");
  return `<!doctype html><meta charset="utf-8"><title>${esc(product.slug)}</title>
<style>body{font-family:sans-serif;max-width:1200px;margin:2rem auto}table{border-collapse:collapse;margin:1rem 0}td,th{border:1px solid #ccc;padding:4px 8px;text-align:left;vertical-align:top;font-size:13px}.g{background:#eef}.k th{background:#ffd}</style>
<h1>${esc(product.title)}</h1><p><a href="${esc(product.sourceUrl)}">${esc(product.sourceUrl)}</a>${extra.source ? ` · specs from <a href="${esc(extra.source)}">${esc(extra.source)}</a>` : ""}</p>
<p>Our models: ${product.variants.map((v) => esc(v.sku)).join(", ")}${extra.datasheetUrl ? ` · <a href="${esc(extra.datasheetUrl)}">Datasheet</a>` : ""}</p>
<table><tr><th>Model</th>${sheet.models.map((m) => `<th>${esc(m.name)}</th>`).join("") || "<th>(all models)</th>"}</tr>
<tr><th>Description</th>${sheet.models.map((m) => `<td>${esc(m.description)}</td>`).join("") || "<td></td>"}</tr>${rowsHtml}</table>
${extra.trimmed != null ? `<p>Description: ${extra.trimmed} chars after removing moved tables (was ${extra.before}).</p><details><summary>Trimmed description</summary>${extra.trimmedHtml}</details>` : ""}`;
}

// ---------- Main ----------

async function main() {
  await connectDB();
  const query = { sourceUrl: { $nin: [null, ""] } };
  if (args.slug) query.slug = args.slug;
  let products = await Product.find(query)
    .sort({ slug: 1 })
    .select("title slug sourceUrl variants.sku description specSheet")
    .lean();
  if (args.brand)
    products = products.filter((p) => brandOf(p.sourceUrl) === args.brand);
  if (!args.force)
    products = products.filter(
      (p) => !p.specSheet?.models?.length && !p.specSheet?.groups?.length,
    );
  if (args.limit) products = products.slice(0, Number(args.limit));
  console.log(
    `${products.length} series to do${DRY ? " (dry run: nothing is saved)" : ""}`,
  );

  const backup = existsSync(BACKUP)
    ? JSON.parse(readFileSync(BACKUP, "utf8"))
    : {};
  const report = [];
  for (const product of products) {
    const brand = brandOf(product.sourceUrl);
    const row = { slug: product.slug, brand, url: product.sourceUrl };
    try {
      const html = await fetchPage(product.sourceUrl);
      const found =
        brand === "hioki"
          ? fromHioki(html)
          : brand === "owon"
            ? fromOwon(html)
            : brand === "rigol"
              ? await fromRigol(html, product)
              : null;
      if (!found) throw new Error("Unknown website");
      const notes = [];
      const sheet = limitSheet(compactSheet(found.sheet), notes);
      if (brand === "rigol")
        for (const r of sheet.groups.flatMap((g) => g.rows)) r.key = true;
      const ours = product.variants.map((v) => v.sku);
      const names = sheet.models.map((m) => normModel(m.name));
      Object.assign(row, {
        models: sheet.models.length,
        rows: sheet.groups.reduce((n, g) => n + g.rows.length, 0),
        matched: ours.filter((s) => names.includes(normModel(s))),
        notSold: sheet.models
          .map((m) => m.name)
          .filter((n) => !ours.some((s) => normModel(s) === normModel(n))),
        notInSheet: ours.filter((s) => !names.includes(normModel(s))),
        datasheet: Boolean(found.datasheetUrl),
        source: found.source ?? product.sourceUrl,
        notes,
      });
      if (!row.rows && !sheet.models.length) {
        row.status = "nothing found";
        report.push(row);
        console.log(`– ${product.slug}: nothing found`);
        continue;
      }
      const description = trimDescription(product.description, found.moved);
      const trimmed = description !== product.description;
      row.descriptionTrimmed = trimmed;
      const specSheet = {
        ...sheet,
        datasheetUrl: found.datasheetUrl,
        source: found.source ?? product.sourceUrl,
      };
      if (DRY) {
        writeFileSync(
          path.join(PREVIEW, `${product.slug}.html`),
          previewHtml(product, sheet, {
            source: found.source,
            datasheetUrl: found.datasheetUrl,
            ...(trimmed
              ? {
                  trimmed: description.length,
                  before: product.description.length,
                  trimmedHtml: description,
                }
              : {}),
          }),
        );
      } else {
        if (trimmed) backup[product.slug] ??= product.description;
        if (trimmed) writeFileSync(BACKUP, JSON.stringify(backup, null, 1));
        await Product.updateOne(
          { _id: product._id },
          { $set: { specSheet, ...(trimmed ? { description } : {}) } },
          { timestamps: false },
        );
      }
      row.status = DRY ? "previewed" : "imported";
      console.log(
        `✓ ${product.slug}: ${row.models} models, ${row.rows} rows${trimmed ? ", description trimmed" : ""}${notes.length ? ` (${notes.join(", ")})` : ""}`,
      );
    } catch (err) {
      row.status = "error";
      row.error = err.message;
      console.log(`✗ ${product.slug}: ${err.message}`);
    }
    report.push(row);
  }

  writeFileSync(REPORT, JSON.stringify(report, null, 1));
  if (DRY)
    writeFileSync(
      path.join(PREVIEW, "index.html"),
      `<!doctype html><meta charset="utf-8"><title>Spec previews</title><style>body{font-family:sans-serif}td{padding:2px 8px}</style><table>${report
        .map(
          (r) =>
            `<tr><td>${r.brand}</td><td>${r.status === "previewed" ? `<a href="${esc(r.slug)}.html">${esc(r.slug)}</a>` : esc(r.slug)}</td><td>${r.status}</td><td>${r.models ?? ""} models</td><td>${r.rows ?? ""} rows</td><td>${esc((r.notSold ?? []).join(", "))}</td></tr>`,
        )
        .join("")}</table>`,
    );
  const by = (s) => report.filter((r) => r.status === s).length;
  console.log(
    `\n${by(DRY ? "previewed" : "imported")} ${DRY ? "previewed" : "imported"}, ${by("nothing found")} with nothing found, ${by("error")} errors. Report: ${REPORT}`,
  );
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
