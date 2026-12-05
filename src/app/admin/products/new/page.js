import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import ProductForm from "@/components/admin/ProductForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { saveProduct } from "../actions";
import { getBrandOptions, getCategoryOptions } from "../data";

export const metadata = { title: "Add Product" };

const EMPTY = {
  title: "",
  slug: "",
  brand: "",
  category: "",
  shortDescription: "",
  description: "",
  specs: {},
  extraSpecs: [],
  images: [],
  variants: [
    {
      sku: "",
      price: "",
      mrp: "",
      stock: "0",
      gstRate: "18",
      hsn: "",
      isEnabled: true,
    },
  ],
  isEnabled: false,
  isObsolete: false,
  isBestSeller: false,
  specSheet: { models: [], groups: [], datasheetUrl: "", source: "" },
  seoTitle: "",
  seoDescription: "",
};

export default function NewProductPage() {
  return (
    <>
      <PageHeader
        title="Add Product"
        crumbs={[
          { label: "Products", href: "/admin/products" },
          { label: "Add" },
        ]}
      />
      <Suspense fallback={<AdminLoading />}>
        <NewProductForm />
      </Suspense>
    </>
  );
}

async function NewProductForm() {
  await requireAdmin("/admin/products/new");
  await connectDB();
  const [brands, categories] = await Promise.all([
    getBrandOptions(),
    getCategoryOptions(),
  ]);
  return (
    <ProductForm
      action={saveProduct.bind(null, null)}
      initial={EMPTY}
      brands={brands}
      categories={categories}
      back=""
      submitLabel="Add Product"
    />
  );
}
