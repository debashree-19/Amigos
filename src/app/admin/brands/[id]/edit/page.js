import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import BrandForm from "@/components/admin/BrandForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { objectId } from "@/lib/validators/admin";
import Brand from "@/models/Brand";
import { saveBrand } from "../../actions";

export const metadata = { title: "Edit Brand" };

export default function EditBrandPage({ params }) {
  return (
    <>
      <PageHeader
        title="Edit Brand"
        crumbs={[{ label: "Brands", href: "/admin/brands" }, { label: "Edit" }]}
      />
      <Suspense fallback={<AdminLoading />}>
        <EditBrandForm params={params} />
      </Suspense>
    </>
  );
}

async function EditBrandForm({ params }) {
  const { id } = await params;
  await requireAdmin(`/admin/brands/${id}/edit`);
  if (!objectId.safeParse(id).success) notFound();

  await connectDB();
  const brand = await Brand.findById(id).lean();
  if (!brand) notFound();

  const initial = {
    name: brand.name,
    slug: brand.slug,
    isActive: brand.isActive !== false,
    logo: brand.logo?.url
      ? { url: brand.logo.url, publicId: brand.logo.publicId }
      : null,
  };
  return (
    <BrandForm
      action={saveBrand.bind(null, id)}
      initial={initial}
      submitLabel="Save Changes"
    />
  );
}
