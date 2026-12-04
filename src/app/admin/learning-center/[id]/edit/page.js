import { EditArticlePage } from "../../../_articles/pages";

export const metadata = { title: "Edit · Learning Center" };

export default function Page({ params }) {
  return <EditArticlePage section="learning-center" params={params} />;
}
