import { ArticleListPage } from "../_articles/pages";

export const metadata = { title: "Learning Center" };

export default function Page({ searchParams }) {
  return (
    <ArticleListPage section="learning-center" searchParams={searchParams} />
  );
}
