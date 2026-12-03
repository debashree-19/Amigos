import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import CategoryForm from "@/components/admin/CategoryForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { saveCategory } from "../actions";
import { getParentOptions } from "../parent-options";

export const metadata = { title: "Add Category" };

const EMPTY = {
  name: "",
  slug: "",
  parent: null,
  description: "",
  sortOrder: "0",
  isActive: true,
  image: null,
  specFields: [],
};

export default function NewCategoryPage() {
  return (
    <>
      <PageHeader
        title="Add Category"
        crumbs={[
          { label: "Categories", href: "/admin/categories" },
          { label: "Add" },
        ]}
      />
      <Suspense fallback={<AdminLoading />}>
        <NewCategoryForm />
      </Suspense>
    </>
  );
}

async function NewCategoryForm() {
  await requireAdmin("/admin/categories/new");
  await connectDB();
  const parents = await getParentOptions();
  return (
    <CategoryForm
      action={saveCategory.bind(null, null)}
      parents={parents}
      initial={EMPTY}
      submitLabel="Add Category"
    />
  );
}
