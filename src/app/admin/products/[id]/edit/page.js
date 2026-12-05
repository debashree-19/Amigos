import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import ProductForm from "@/components/admin/ProductForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { paiseToRupees } from "@/lib/money";
import { objectId } from "@/lib/validators/admin";
import Product from "@/models/Product";
import { saveProduct } from "../../actions";
import { getBrandOptions, getCategoryOptions } from "../../data";

export const metadata = { title: "Edit Product" };

export default function EditProductPage({ params, searchParams }) {
  return (
    <>
      <PageHeader
        title="Edit Product"
        crumbs={[
          { label: "Products", href: "/admin/products" },
          { label: "Edit" },
        ]}
      />
      <Suspense fallback={<AdminLoading />}>
        <EditProductForm params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function EditProductForm({ params, searchParams }) {
  const { id } = await params;
  await requireAdmin(`/admin/products/${id}/edit`);
  if (!objectId.safeParse(id).success) notFound();
  const back = new URLSearchParams(
    String((await searchParams).back ?? ""),
  ).toString();

  await connectDB();
  const [p, brands, categories] = await Promise.all([
    Product.findById(id).lean(),
    getBrandOptions(),
    getCategoryOptions(),
  ]);
  if (!p) notFound();

  const initial = {
    title: p.title,
    slug: p.slug,
    brand: String(p.brand),
    category: String(p.category),
    shortDescription: p.shortDescription ?? "",
    description: p.description ?? "",
    specs: Object.fromEntries(
      Object.entries(p.specs ?? {}).map(([k, val]) => [k, String(val)]),
    ),
    extraSpecs: (p.extraSpecs ?? []).map((s) => ({
      label: s.label,
      value: s.value,
    })),
    images: (p.images ?? []).map((i) => ({
      url: i.url,
      publicId: i.publicId,
      alt: i.alt ?? "",
    })),
    variants: p.variants.map((v) => ({
      _id: String(v._id),
      sku: v.sku,
      price: paiseToRupees(v.price),
      mrp: paiseToRupees(v.mrp),
      stock: String(v.stock ?? 0),
      gstRate: String(v.gstRate ?? 18),
      hsn: v.hsn ?? "",
      isEnabled: v.isEnabled !== false,
    })),
    isEnabled: p.isEnabled,
    isObsolete: p.isObsolete,
    isBestSeller: Boolean(p.isBestSeller),
    specSheet: {
      models: (p.specSheet?.models ?? []).map((m) => ({
        name: m.name ?? "",
        description: m.description ?? "",
      })),
      groups: (p.specSheet?.groups ?? []).map((g) => ({
        title: g.title ?? "",
        rows: g.rows.map((r) => ({
          label: r.label ?? "",
          values: [...r.values],
          key: Boolean(r.key),
        })),
      })),
      datasheetUrl: p.specSheet?.datasheetUrl ?? "",
      source: p.specSheet?.source ?? "",
    },
    seoTitle: p.seo?.title ?? "",
    seoDescription: p.seo?.description ?? "",
  };

  return (
    <ProductForm
      action={saveProduct.bind(null, id)}
      initial={initial}
      brands={brands}
      categories={categories}
      back={back}
      sourceUrl={p.sourceUrl}
      submitLabel="Save Changes"
    />
  );
}
