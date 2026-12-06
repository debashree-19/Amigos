import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import BannerForm from "@/components/admin/BannerForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { objectId } from "@/lib/validators/admin";
import HomeBanner from "@/models/HomeBanner";
import { saveBanner } from "../../actions";

export const metadata = { title: "Edit Slide" };

const image = (i) => (i?.url ? { url: i.url, publicId: i.publicId } : null);

export default function EditBannerPage({ params }) {
  return (
    <>
      <PageHeader
        title="Edit Slide"
        crumbs={[
          { label: "Home Banners", href: "/admin/banners" },
          { label: "Edit" },
        ]}
      />
      <Suspense fallback={<AdminLoading />}>
        <EditBannerForm params={params} />
      </Suspense>
    </>
  );
}

async function EditBannerForm({ params }) {
  const { id } = await params;
  await requireAdmin(`/admin/banners/${id}/edit`);
  if (!objectId.safeParse(id).success) notFound();

  await connectDB();
  const b = await HomeBanner.findById(id).lean();
  if (!b) notFound();

  const initial = {
    image: image(b.image),
    mobileImage: image(b.mobileImage),
    heading: b.heading,
    highlight: b.highlight ?? "",
    text: b.text,
    buttonLabel: b.buttonLabel,
    link: b.link,
    sortOrder: b.sortOrder,
    isActive: b.isActive,
  };
  return (
    <BannerForm
      action={saveBanner.bind(null, id)}
      initial={initial}
      submitLabel="Save Changes"
    />
  );
}
