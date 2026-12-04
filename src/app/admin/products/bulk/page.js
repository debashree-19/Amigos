import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import PriceUpload from "@/components/admin/PriceUpload";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth-guards";
import { applyPriceChanges, previewPriceSheet } from "./actions";

export const metadata = { title: "Bulk Price & Stock" };

export default function BulkPricePage() {
  return (
    <>
      <PageHeader
        title="Bulk Price & Stock"
        crumbs={[
          { label: "Products", href: "/admin/products" },
          { label: "Bulk Price & Stock" },
        ]}
      />
      <Suspense fallback={<AdminLoading />}>
        <BulkPriceUpload />
      </Suspense>
    </>
  );
}

async function BulkPriceUpload() {
  await requireAdmin("/admin/products/bulk");
  return <PriceUpload preview={previewPriceSheet} apply={applyPriceChanges} />;
}
