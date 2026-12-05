// Spec sheets: a series' technical specifications, one column per model.
//   { models: [{ name, description }], groups: [{ title, rows: [{ label, values, key }] }] }
// A row's `values` has one entry per model, or a single entry shared by all.
// Safe to use in the browser and on the server.

export const MAX_SHEET = { models: 20, groups: 40, rows: 400, text: 1500 };

// Model numbers compared without case, spaces or punctuation ("DG821 PRO" = "dg821-pro").
export const normModel = (s) =>
  String(s ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

// A row's value for model `i`.
export const cellFor = (row, i) =>
  row.values.length === 1 ? row.values[0] : (row.values[i] ?? "");

// A row's values for display, with equal neighbours merged: [{ value, span }].
export function mergedCells(row, modelCount) {
  const cells = [];
  for (let i = 0; i < Math.max(1, modelCount); i++) {
    const value = cellFor(row, i);
    const last = cells.at(-1);
    if (last && last.value === value) last.span++;
    else cells.push({ value, span: 1 });
  }
  return cells;
}

export const sheetRows = (sheet) => sheet?.groups.flatMap((g) => g.rows) ?? [];

// Tidies a sheet before saving: trims text, drops empty rows and groups, and
// stores a row whose values are all the same as one shared value.
export function compactSheet(sheet) {
  const t = (s) =>
    String(s ?? "")
      .replace(/\s+/g, " ")
      .trim();
  const models = sheet.models
    .map((m) => ({ name: t(m.name), description: t(m.description) }))
    .filter((m) => m.name);
  const groups = sheet.groups
    .map((g) => ({
      title: t(g.title),
      rows: g.rows
        .map((r) => {
          let values = r.values.map(t);
          if (models.length > 1)
            values = Array.from({ length: models.length }, (_, i) =>
              t(values.length === 1 ? values[0] : values[i]),
            );
          else values = [values.filter(Boolean).join(" / ")];
          if (values.every((v) => v === values[0])) values = [values[0] ?? ""];
          return { label: t(r.label), values, key: Boolean(r.key) };
        })
        .filter((r) => r.label || r.values.some(Boolean)),
    }))
    .filter((g) => g.rows.length);
  return { ...sheet, models, groups };
}

// A table copied from Excel or a datasheet (tab-separated). The first line is
// the model names (its first cell, the label column, is ignored); a line with
// one cell starts a group. With a single model column, every value is shared.
export function parsePastedTable(text) {
  const lines = String(text)
    .split(/\r?\n/)
    .map((l) => l.split("\t").map((c) => c.trim()))
    .filter((cells) => cells.some(Boolean));
  if (!lines.length) return null;
  const [head, ...body] = lines;
  const models = head.slice(1).map((name) => ({ name, description: "" }));
  const groups = [];
  let group = null;
  for (const cells of body) {
    const filled = cells.filter(Boolean);
    if (filled.length === 1 && cells.length === 1) {
      group = { title: filled[0], rows: [] };
      groups.push(group);
      continue;
    }
    if (!group) {
      group = { title: "", rows: [] };
      groups.push(group);
    }
    group.rows.push({ label: cells[0], values: cells.slice(1), key: false });
  }
  return compactSheet({ models, groups });
}
