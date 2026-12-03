import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import CategoryForm from "@/components/admin/CategoryForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { objectId } from "@/lib/validators/admin";
import Category from "@/models/Category";
import { saveCategory } from "../../actions";
import { getParentOptions } from "../../parent-options";

export const metadata = { title: "Edit Category" };

export default function EditCategoryPage({ params }) {
  return (
    <>
      <PageHeader
        title="Edit Category"
        crumbs={[
          { label: "Categories", href: "/admin/categories" },
          { label: "Edit" },
        ]}
      />
      <Suspense fallback={<AdminLoading />}>
        <EditCategoryForm params={params} />
      </Suspense>
    </>
  );
}

async function EditCategoryForm({ params }) {
  const { id } = await params;
  await requireAdmin(`/admin/categories/${id}/edit`);
  if (!objectId.safeParse(id).success) notFound();

  await connectDB();
  const [cat, parents] = await Promise.all([
    Category.findById(id).lean(),
    getParentOptions(id),
  ]);
  if (!cat) notFound();

  const initial = {
    name: cat.name,
    slug: cat.slug,
    parent: cat.parent ? String(cat.parent) : null,
    description: cat.description ?? "",
    sortOrder: String(cat.sortOrder ?? 0),
    isActive: cat.isActive,
    image: cat.image
      ? { url: cat.image.url, publicId: cat.image.publicId }
      : null,
    specFields: (cat.specFields ?? []).map((f) => ({
      key: f.key,
      label: f.label,
      unit: f.unit ?? "",
      type: f.type,
      filterable: Boolean(f.filterable),
    })),
  };

  return (
    <CategoryForm
      action={saveCategory.bind(null, id)}
      parents={parents}
      initial={initial}
      submitLabel="Save Changes"
    />
  );
}
