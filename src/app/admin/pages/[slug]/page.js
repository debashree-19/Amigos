import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import PageForm from "@/components/admin/PageForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import Page from "@/models/Page";
import { savePage } from "../actions";
import { CONTENT_PAGES } from "../content-pages";

export const metadata = { title: "Edit Page" };

export default function EditPagePage({ params }) {
  return (
    <>
      <PageHeader
        title="Edit Page"
        crumbs={[{ label: "Pages", href: "/admin/pages" }, { label: "Edit" }]}
      />
      <Suspense fallback={<AdminLoading />}>
        <EditPage params={params} />
      </Suspense>
    </>
  );
}

async function EditPage({ params }) {
  const { slug } = await params;
  await requireAdmin(`/admin/pages/${slug}`);
  const def = CONTENT_PAGES[slug];
  if (!def) notFound();
  await connectDB();
  const page = await Page.findOne({ slug }).select("title content").lean();
  return (
    <PageForm
      action={savePage.bind(null, slug)}
      initial={{
        title: page?.title ?? def.title,
        content: page?.content ?? "",
      }}
      hint={def.hint}
    />
  );
}
