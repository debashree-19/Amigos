"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import FormAlert from "@/components/shop/FormAlert";
import Icon from "@/components/ui/Icon";
import SubmitButton from "@/components/ui/SubmitButton";
import { formatInr } from "@/lib/format";
import { Badge, Card, table } from "./ui";

const LABELS = {
  price: "Price",
  mrp: "MRP",
  stock: "Stock",
  gstRate: "GST %",
  hsn: "HSN",
};
const show = (field, value) =>
  value == null
    ? "—"
    : field === "price" || field === "mrp"
      ? formatInr(value)
      : String(value);

// Upload a price & stock sheet, review every change, then apply.
export default function PriceUpload({ preview, apply }) {
  const [state, formAction] = useActionState(preview, null);
  const [result, setResult] = useState(null);
  const [applying, startApply] = useTransition();
  const [shownFor, setShownFor] = useState(null);

  // A new preview clears the last "applied" message.
  if (state !== shownFor) {
    setShownFor(state);
    setResult(null);
  }

  const changes = state?.changes ?? [];

  return (
    <div className="flex flex-col gap-gutter-lg">
      <Card className="p-gutter-lg flex flex-col gap-gutter-md">
        <ol className="list-decimal pl-gutter-lg font-body text-body-md text-on-surface flex flex-col gap-gutter-xs">
          <li>
            <a
              href="/admin/products/bulk/template"
              className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:text-secondary"
            >
              <Icon name="download" className="text-title-md" />
              Download the current price list
            </a>{" "}
            (every model, with its current values).
          </li>
          <li>
            Edit Price, MRP, Stock, GST % or HSN. Prices are in rupees and
            include GST. Leave a cell empty to keep the current value. You can
            delete rows you are not changing.
          </li>
          <li>Upload the file and check the changes before applying them.</li>
        </ol>
        <form
          action={formAction}
          className="flex flex-wrap items-center gap-gutter-md"
        >
          <input
            type="file"
            name="file"
            accept=".xlsx,.xls,.csv"
            required
            aria-label="Price sheet"
            className="font-body text-body-md file:mr-gutter-md file:px-gutter-md file:py-gutter-xs file:rounded file:border file:border-outline-variant file:bg-surface file:font-label file:text-label-lg"
          />
          <SubmitButton pendingText="Reading…">Preview changes</SubmitButton>
        </form>
        <FormAlert message={state?.error} />
      </Card>

      {result?.error && <FormAlert message={result.error} />}
      {result && !result.error && (
        <output className="flex items-center gap-gutter-sm rounded border border-primary bg-primary/5 px-gutter-md py-gutter-sm font-body text-body-md text-primary">
          <Icon name="check_circle" className="text-title-lg" />
          Updated {result.applied} model(s) in {result.products} product(s).{" "}
          <Link href="/admin/products" className="underline">
            Back to products
          </Link>
        </output>
      )}

      {state && !state.error && !result && (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md p-gutter-md">
            <div className="flex flex-wrap gap-gutter-sm">
              <Badge tone="success">{changes.length} to update</Badge>
              <Badge>{state.unchanged} unchanged</Badge>
              {state.unknown.length > 0 && (
                <Badge tone="warning">{state.unknown.length} unknown SKU</Badge>
              )}
              {state.errors.length > 0 && (
                <Badge tone="danger">{state.errors.length} with errors</Badge>
              )}
            </div>
            <button
              type="button"
              disabled={changes.length === 0 || applying}
              onClick={() =>
                startApply(async () =>
                  setResult(await apply(JSON.stringify(changes))),
                )
              }
              className="inline-flex items-center px-gutter-lg py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg uppercase tracking-wide hover:opacity-90 disabled:opacity-50"
            >
              {applying ? "Applying…" : `Apply ${changes.length} change(s)`}
            </button>
          </div>

          {state.errors.length > 0 && (
            <div className="px-gutter-md pb-gutter-md">
              <h2 className="font-title text-title-md text-error mb-gutter-xs">
                Rows with errors (not applied)
              </h2>
              <ul className="font-body text-body-sm text-error list-disc pl-gutter-lg">
                {state.errors.map((e) => (
                  <li key={`${e.line}-${e.sku}`}>
                    Row {e.line}
                    {e.sku ? ` (${e.sku})` : ""}: {e.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {state.unknown.length > 0 && (
            <p className="px-gutter-md pb-gutter-md font-body text-body-sm text-on-surface-variant">
              <strong>Not found, skipped:</strong> {state.unknown.join(", ")}
            </p>
          )}

          {changes.length > 0 && (
            <div className={table.wrap}>
              <table className={table.table}>
                <thead className={table.thead}>
                  <tr>
                    <th className={table.th}>SKU</th>
                    <th className={table.th}>Product</th>
                    <th className={table.th}>Changes</th>
                  </tr>
                </thead>
                <tbody>
                  {changes.map((c) => (
                    <tr key={c.sku} className={table.tr}>
                      <td className={`${table.td} font-mono text-mono-md`}>
                        {c.sku}
                      </td>
                      <td className={table.td}>{c.title}</td>
                      <td className={table.td}>
                        {Object.entries(c.diff).map(([f, d]) => (
                          <span key={f} className="block whitespace-nowrap">
                            {LABELS[f]}:{" "}
                            <span className="text-on-surface-variant line-through">
                              {show(f, d.from)}
                            </span>{" "}
                            → <strong>{show(f, d.to)}</strong>
                          </span>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
