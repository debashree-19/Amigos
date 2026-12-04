import * as XLSX from "xlsx";
import { parseRupees } from "@/lib/money";

// Columns of the price & stock sheet. A blank cell leaves that value unchanged.
export const COLUMNS = [
  "SKU",
  "Product",
  "Price (₹)",
  "MRP (₹)",
  "Stock",
  "GST %",
  "HSN",
];

const norm = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z]/g, "");
const HEADER_KEYS = {
  sku: ["sku", "model", "modelnumber"],
  price: ["price", "pricers", "sellingprice"],
  mrp: ["mrp", "mrprs"],
  stock: ["stock", "qty", "quantity"],
  gstRate: ["gst", "gstrate"],
  hsn: ["hsn", "hsncode"],
};

const blank = (v) => v == null || String(v).trim() === "";

// Reads the first sheet of an .xlsx/.csv file into
// { rows: [{ line, sku, price?, mrp?, stock?, gstRate?, hsn? }], errors: [{ line, sku, message }] }.
// Only the fields that have a value in the sheet are present on a row.
// CSV text is decoded as UTF-8 (so "₹" survives); spreadsheets are read as files.
export function readPriceSheet(buffer, isCsv = false) {
  const wb = isCsv
    ? XLSX.read(buffer.toString("utf8").replace(/^\uFEFF/, ""), {
        type: "string",
      })
    : XLSX.read(buffer, { type: "buffer" });
  const ws = wb.Sheets[wb.SheetNames[0]];
  if (!ws) return { fatal: "The file has no sheets." };
  const table = XLSX.utils.sheet_to_json(ws, {
    header: 1,
    defval: null,
    raw: true,
  });
  const header = (table[0] ?? []).map((h) => norm(h ?? ""));
  const col = {};
  for (const [field, names] of Object.entries(HEADER_KEYS)) {
    const i = header.findIndex((h) => names.includes(h));
    if (i >= 0) col[field] = i;
  }
  if (col.sku == null) {
    return {
      fatal:
        'The first row must have a "SKU" column. Download the template to see the layout.',
    };
  }
  if (Object.keys(col).length === 1) {
    return { fatal: "No Price, MRP, Stock, GST % or HSN column found." };
  }

  const rows = [];
  const errors = [];
  const seen = new Set();
  table.slice(1).forEach((cells, i) => {
    const line = i + 2; // spreadsheet row number
    const sku = String(cells[col.sku] ?? "")
      .trim()
      .toUpperCase();
    const get = (f) => (col[f] == null ? null : cells[col[f]]);
    const fields = ["price", "mrp", "stock", "gstRate", "hsn"];
    if (!sku) {
      if (fields.some((f) => !blank(get(f))))
        errors.push({ line, sku: "", message: "Missing SKU" });
      return;
    }
    if (seen.has(sku)) {
      errors.push({
        line,
        sku,
        message: "This SKU appears more than once in the file",
      });
      return;
    }
    seen.add(sku);

    const row = { line, sku };
    const problems = [];
    for (const f of ["price", "mrp"]) {
      if (blank(get(f))) continue;
      const paise = parseRupees(get(f));
      const name = f === "price" ? "Price" : "MRP";
      if (!Number.isFinite(paise))
        problems.push(
          `${name} "${get(f)}" is not an amount (use e.g. 12500 or 12500.50)`,
        );
      else if (paise <= 0) problems.push(`${name} must be more than 0`);
      else row[f] = paise;
    }
    if (!blank(get("stock"))) {
      const n = Number(String(get("stock")).replace(/,/g, ""));
      if (!Number.isInteger(n) || n < 0)
        problems.push("Stock must be a whole number, 0 or more");
      else row.stock = n;
    }
    if (!blank(get("gstRate"))) {
      const n = Number(String(get("gstRate")).replace("%", ""));
      if (!Number.isFinite(n) || n < 0 || n > 28)
        problems.push("GST % must be between 0 and 28");
      else row.gstRate = n;
    }
    if (!blank(get("hsn"))) {
      const hsn = String(get("hsn")).trim();
      if (!/^(\d{4}|\d{6}|\d{8})$/.test(hsn))
        problems.push("HSN must be 4, 6 or 8 digits");
      else row.hsn = hsn;
    }
    if (problems.length)
      errors.push({ line, sku, message: problems.join("; ") });
    else if (Object.keys(row).length > 2) rows.push(row);
  });
  return { rows, errors };
}

// The current catalogue as a downloadable sheet, one row per model.
export function writePriceSheet(products) {
  const data = [COLUMNS];
  for (const p of products) {
    for (const v of p.variants) {
      data.push([
        v.sku,
        p.title,
        v.price == null ? null : v.price / 100,
        v.mrp == null ? null : v.mrp / 100,
        v.stock ?? 0,
        v.gstRate ?? 18,
        v.hsn ?? null,
      ]);
    }
  }
  const ws = XLSX.utils.aoa_to_sheet(data);
  ws["!cols"] = [
    { wch: 22 },
    { wch: 48 },
    { wch: 12 },
    { wch: 12 },
    { wch: 8 },
    { wch: 7 },
    { wch: 10 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Prices");
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
}
