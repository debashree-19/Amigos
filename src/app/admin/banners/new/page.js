import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import BannerForm from "@/components/admin/BannerForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import HomeBanner from "@/models/HomeBanner";
import { saveBanner } from "../actions";

export const metadata = { title: "Add Slide" };

export default function NewBannerPage() {
  return (
    <>
      <PageHeader
        title="Add Slide"
        crumbs={[
          { label: "Home Banners", href: "/admin/banners" },
          { label: "Add" },
        ]}
      />
      <Suspense fallback={<AdminLoading />}>
        <NewBannerForm />
      </Suspense>
    </>
  );
}

async function NewBannerForm() {
  await requireAdmin("/admin/banners/new");
  await connectDB();
  // A new slide goes last.
  const last = await HomeBanner.findOne()
    .sort({ sortOrder: -1 })
    .select("sortOrder")
    .lean();
  const initial = {
    image: null,
    mobileImage: null,
    heading: "",
    highlight: "",
    text: "",
    buttonLabel: "",
    link: "",
    sortOrder: last ? Math.min(last.sortOrder + 1, 999) : 1,
    isActive: true,
  };
  return (
    <BannerForm
      action={saveBanner.bind(null, null)}
      initial={initial}
      submitLabel="Add Slide"
    />
  );
}
