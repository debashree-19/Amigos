import { EditArticlePage } from "../../../_articles/pages";

export const metadata = { title: "Edit · Blogs" };

export default function Page({ params }) {
  return <EditArticlePage section="blog" params={params} />;
}
