import { ArticleListPage } from "../_articles/pages";

export const metadata = { title: "Blogs" };

export default function Page({ searchParams }) {
  return <ArticleListPage section="blog" searchParams={searchParams} />;
}
