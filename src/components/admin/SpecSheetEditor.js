"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { MAX_SHEET, normModel, parsePastedTable } from "@/lib/spec-sheet";

const input =
  "w-full rounded border border-outline-variant bg-surface px-gutter-sm py-1.5 font-body text-body-md text-on-surface outline-none focus:border-secondary";
const smallButton =
  "inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-outline-variant font-label text-label-lg hover:border-secondary hover:text-secondary";
const iconButton =
  "w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high disabled:opacity-30";

const move = (list, i, by) => {
  const j = i + by;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};

// The series' spec sheet: models (with a one-line description), groups of spec
// rows with a value per model, and the datasheet link. Saved as JSON in the
// hidden "specSheet" field. `skus` are the product's model numbers, to flag
// sheet models it doesn't sell.
export default function SpecSheetEditor({ initial, skus, error }) {
  const [sheet, setSheet] = useState(initial);
  const [paste, setPaste] = useState("");
  const [pasteNote, setPasteNote] = useState("");
  const n = sheet.models.length;
  const perModel = n > 1;
  const sold = new Set(skus.map(normModel));

  const update = (patch) => setSheet((s) => ({ ...s, ...patch }));
  // Applies fn to every row's values (to keep them in step with the models).
  const mapValues = (groups, fn) =>
    groups.map((g) => ({
      ...g,
      rows: g.rows.map((r) =>
        r.values.length > 1 ? { ...r, values: fn(r.values) } : r,
      ),
    }));
  const setModel = (i, patch) =>
    update({
      models: sheet.models.map((m, j) => (j === i ? { ...m, ...patch } : m)),
    });
  const addModel = () =>
    update({
      models: [...sheet.models, { name: "", description: "" }],
      groups: mapValues(sheet.groups, (v) => [...v, ""]),
    });
  const removeModel = (i) =>
    update({
      models: sheet.models.filter((_, j) => j !== i),
      groups: mapValues(sheet.groups, (v) => v.filter((_, j) => j !== i)),
    });
  const moveModel = (i, by) =>
    update({
      models: move(sheet.models, i, by),
      groups: mapValues(sheet.groups, (v) => move(v, i, by)),
    });

  const setGroup = (gi, patch) =>
    update({
      groups: sheet.groups.map((g, j) => (j === gi ? { ...g, ...patch } : g)),
    });
  const setRow = (gi, ri, patch) =>
    setGroup(gi, {
      rows: sheet.groups[gi].rows.map((r, j) =>
        j === ri ? { ...r, ...patch } : r,
      ),
    });
  const setCell = (gi, ri, ci, value) => {
    const row = sheet.groups[gi].rows[ri];
    setRow(gi, ri, {
      values: row.values.map((v, j) => (j === ci ? value : v)),
    });
  };
  const toggleShared = (gi, ri) => {
    const row = sheet.groups[gi].rows[ri];
    setRow(gi, ri, {
      values:
        row.values.length > 1
          ? [row.values.find(Boolean) ?? ""]
          : Array.from({ length: n }, () => row.values[0] ?? ""),
    });
  };
  const addRow = (gi) =>
    setGroup(gi, {
      rows: [...sheet.groups[gi].rows, { label: "", values: [""], key: false }],
    });

  function applyPaste(mode) {
    const pasted = parsePastedTable(paste);
    if (!pasted || (!pasted.groups.length && !pasted.models.length)) {
      setPasteNote("Nothing to add: paste a table with at least two lines.");
      return;
    }
    if (mode === "replace" || !sheet.groups.length) {
      update({ models: pasted.models, groups: pasted.groups });
    } else {
      // Added rows follow this sheet's models: matched by name, else shared.
      const at = pasted.models.map((m) =>
        sheet.models.findIndex((x) => normModel(x.name) === normModel(m.name)),
      );
      const groups = pasted.groups.map((g) => ({
        ...g,
        rows: g.rows.map((r) =>
          r.values.length > 1 && perModel
            ? {
                ...r,
                values: sheet.models.map(
                  (_, i) => r.values[at.indexOf(i)] ?? "",
                ),
              }
            : { ...r, values: [r.values.filter(Boolean).join(" / ")] },
        ),
      }));
      update({ groups: [...sheet.groups, ...groups] });
    }
    setPaste("");
    setPasteNote(
      `${pasted.groups.reduce((s, g) => s + g.rows.length, 0)} rows ${mode === "replace" ? "pasted" : "added"}. Check them, then save.`,
    );
  }

  const rowCount = sheet.groups.reduce((s, g) => s + g.rows.length, 0);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <input type="hidden" name="specSheet" value={JSON.stringify(sheet)} />
      <div>
        <h2 className="font-title text-title-lg text-on-surface">
          Models &amp; Technical Specifications
        </h2>
        <p className="font-body text-body-sm text-on-surface-variant">
          Shown on the product page as the Models table and the Technical
          Specifications. Rows ticked as key specs become columns in the Models
          table and appear in the buy box.
          {sheet.source && (
            <>
              {" "}
              Imported from{" "}
              <a
                href={sheet.source}
                target="_blank"
                rel="noopener noreferrer"
                className="text-secondary underline break-all"
              >
                {sheet.source}
              </a>
              .
            </>
          )}
        </p>
        {error && (
          <p className="mt-gutter-xs font-body text-body-sm text-error">
            {error}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-gutter-xs">
        <label
          htmlFor="sheet-datasheet"
          className="font-label text-label-lg text-on-surface"
        >
          Datasheet link (PDF)
        </label>
        <input
          id="sheet-datasheet"
          type="url"
          value={sheet.datasheetUrl}
          placeholder="https://…"
          onChange={(e) => update({ datasheetUrl: e.target.value })}
          className={input}
        />
      </div>

      <details className="rounded border border-outline-variant p-gutter-md">
        <summary className="cursor-pointer font-label text-label-lg text-on-surface">
          Paste a table from Excel or a datasheet
        </summary>
        <div className="mt-gutter-sm flex flex-col gap-gutter-sm">
          <p className="font-body text-body-sm text-on-surface-variant">
            First line: an empty cell, then one model number per column. Then
            one spec per line: its name, then a value per model. A line with
            only one cell starts a group.
          </p>
          <textarea
            aria-label="Pasted table"
            rows={6}
            value={paste}
            onChange={(e) => setPaste(e.target.value)}
            className={`${input} font-mono text-body-sm`}
          />
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => applyPaste("replace")}
              className={smallButton}
            >
              Replace the sheet
            </button>
            <button
              type="button"
              onClick={() => applyPaste("append")}
              className={smallButton}
            >
              Add as new rows
            </button>
            {pasteNote && (
              <output className="font-body text-body-sm text-on-surface-variant">
                {pasteNote}
              </output>
            )}
          </div>
        </div>
      </details>

      <section className="flex flex-col gap-gutter-sm">
        <h3 className="font-label text-label-lg text-on-surface">
          Models ({n})
        </h3>
        {sheet.models.map((m, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: models are positional
            key={i}
            className="flex flex-wrap items-start gap-gutter-sm"
          >
            <div className="w-full sm:w-44">
              <input
                aria-label={`Model ${i + 1} number`}
                value={m.name}
                placeholder="Model number"
                maxLength={100}
                onChange={(e) => setModel(i, { name: e.target.value })}
                className={`${input} font-mono`}
              />
              {m.name && !sold.has(normModel(m.name)) && (
                <p className="font-body text-body-sm text-on-surface-variant">
                  Not one of this product&apos;s models: shown with Get a quote.
                </p>
              )}
            </div>
            <input
              aria-label={`Model ${i + 1} description`}
              value={m.description}
              placeholder="One-line description (optional)"
              maxLength={MAX_SHEET.text}
              onChange={(e) => setModel(i, { description: e.target.value })}
              className={`${input} flex-1 min-w-48`}
            />
            <button
              type="button"
              aria-label={`Move model ${i + 1} up`}
              disabled={i === 0}
              onClick={() => moveModel(i, -1)}
              className={iconButton}
            >
              <Icon name="arrow_upward" size={18} />
            </button>
            <button
              type="button"
              aria-label={`Move model ${i + 1} down`}
              disabled={i === n - 1}
              onClick={() => moveModel(i, 1)}
              className={iconButton}
            >
              <Icon name="arrow_downward" size={18} />
            </button>
            <button
              type="button"
              aria-label={`Remove model ${i + 1}`}
              onClick={() => removeModel(i)}
              className={`${iconButton} text-error hover:bg-error/10`}
            >
              <Icon name="close" size={18} />
            </button>
          </div>
        ))}
        <div>
          <button
            type="button"
            onClick={addModel}
            disabled={n >= MAX_SHEET.models}
            className={smallButton}
          >
            <Icon name="add" className="text-title-md" />
            Add model
          </button>
        </div>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <h3 className="font-label text-label-lg text-on-surface">
          Specifications ({rowCount} rows)
        </h3>
        {sheet.groups.map((g, gi) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: groups are positional
            key={gi}
            className="rounded border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center gap-gutter-sm">
              <input
                aria-label={`Group ${gi + 1} title`}
                value={g.title}
                placeholder="Group title, e.g. Vertical System (optional)"
                maxLength={200}
                onChange={(e) => setGroup(gi, { title: e.target.value })}
                className={`${input} font-title`}
              />
              <button
                type="button"
                aria-label={`Move group ${gi + 1} up`}
                disabled={gi === 0}
                onClick={() => update({ groups: move(sheet.groups, gi, -1) })}
                className={iconButton}
              >
                <Icon name="arrow_upward" size={18} />
              </button>
              <button
                type="button"
                aria-label={`Move group ${gi + 1} down`}
                disabled={gi === sheet.groups.length - 1}
                onClick={() => update({ groups: move(sheet.groups, gi, 1) })}
                className={iconButton}
              >
                <Icon name="arrow_downward" size={18} />
              </button>
              <button
                type="button"
                aria-label={`Remove group ${gi + 1}`}
                onClick={() =>
                  update({ groups: sheet.groups.filter((_, j) => j !== gi) })
                }
                className={`${iconButton} text-error hover:bg-error/10`}
              >
                <Icon name="delete" size={18} />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse font-body text-body-sm">
                <thead className="text-left font-label text-label-sm text-on-surface-variant">
                  <tr>
                    <th className="p-1 min-w-48">Spec</th>
                    {perModel ? (
                      sheet.models.map((m, i) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: models are positional
                        <th key={i} className="p-1 min-w-36 font-mono">
                          {m.name || `Model ${i + 1}`}
                        </th>
                      ))
                    ) : (
                      <th className="p-1 min-w-64">Value</th>
                    )}
                    {perModel && <th className="p-1">Same for all</th>}
                    <th className="p-1">Key spec</th>
                    <th className="p-1">
                      <span className="sr-only">Remove</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {g.rows.map((r, ri) => {
                    const shared = r.values.length <= 1;
                    const name = r.label || `row ${ri + 1}`;
                    return (
                      // biome-ignore lint/suspicious/noArrayIndexKey: rows are positional
                      <tr key={ri} className="align-top">
                        <td className="p-1">
                          <input
                            aria-label={`Spec name, group ${gi + 1} row ${ri + 1}`}
                            value={r.label}
                            maxLength={300}
                            onChange={(e) =>
                              setRow(gi, ri, { label: e.target.value })
                            }
                            className={input}
                          />
                        </td>
                        {shared ? (
                          <td className="p-1" colSpan={perModel ? n : 1}>
                            <input
                              aria-label={`${name}: value for all models`}
                              value={r.values[0] ?? ""}
                              maxLength={MAX_SHEET.text}
                              onChange={(e) =>
                                setCell(gi, ri, 0, e.target.value)
                              }
                              className={input}
                            />
                          </td>
                        ) : (
                          sheet.models.map((m, ci) => (
                            // biome-ignore lint/suspicious/noArrayIndexKey: cells are positional
                            <td key={ci} className="p-1">
                              <input
                                aria-label={`${name}: ${m.name || `model ${ci + 1}`}`}
                                value={r.values[ci] ?? ""}
                                maxLength={MAX_SHEET.text}
                                onChange={(e) =>
                                  setCell(gi, ri, ci, e.target.value)
                                }
                                className={input}
                              />
                            </td>
                          ))
                        )}
                        {perModel && (
                          <td className="p-1 text-center">
                            <input
                              type="checkbox"
                              aria-label={`${name}: same for all models`}
                              checked={shared}
                              onChange={() => toggleShared(gi, ri)}
                              className="mt-2 w-4 h-4 accent-primary"
                            />
                          </td>
                        )}
                        <td className="p-1 text-center">
                          <input
                            type="checkbox"
                            aria-label={`${name}: key spec`}
                            checked={r.key}
                            onChange={(e) =>
                              setRow(gi, ri, { key: e.target.checked })
                            }
                            className="mt-2 w-4 h-4 accent-primary"
                          />
                        </td>
                        <td className="p-1">
                          <button
                            type="button"
                            aria-label={`Remove ${name}`}
                            onClick={() =>
                              setGroup(gi, {
                                rows: g.rows.filter((_, j) => j !== ri),
                              })
                            }
                            className={`${iconButton} text-error hover:bg-error/10`}
                          >
                            <Icon name="close" size={18} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div>
              <button
                type="button"
                onClick={() => addRow(gi)}
                className={smallButton}
              >
                <Icon name="add" className="text-title-md" />
                Add spec
              </button>
            </div>
          </div>
        ))}
        <div>
          <button
            type="button"
            onClick={() =>
              update({
                groups: [
                  ...sheet.groups,
                  {
                    title: "",
                    rows: [{ label: "", values: [""], key: false }],
                  },
                ],
              })
            }
            disabled={sheet.groups.length >= MAX_SHEET.groups}
            className={smallButton}
          >
            <Icon name="add" className="text-title-md" />
            Add group
          </button>
        </div>
      </section>
    </div>
  );
}
