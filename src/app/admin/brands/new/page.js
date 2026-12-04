import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import BrandForm from "@/components/admin/BrandForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth-guards";
import { saveBrand } from "../actions";

export const metadata = { title: "Add Brand" };

const EMPTY = { name: "", slug: "", isActive: true, logo: null };

export default function NewBrandPage() {
  return (
    <>
      <PageHeader
        title="Add Brand"
        crumbs={[{ label: "Brands", href: "/admin/brands" }, { label: "Add" }]}
      />
      <Suspense fallback={<AdminLoading />}>
        <NewBrandForm />
      </Suspense>
    </>
  );
}

async function NewBrandForm() {
  await requireAdmin("/admin/brands/new");
  return (
    <BrandForm
      action={saveBrand.bind(null, null)}
      initial={EMPTY}
      submitLabel="Add Brand"
    />
  );
}
