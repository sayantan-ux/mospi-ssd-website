import { notFound } from "next/navigation";
import { PageHero } from "@/components/ui";
import { divisionMap, searchIndex } from "@/lib/content";

type NewsArticle = { k: string; u: string; t: string; d?: keyof typeof divisionMap; m?: string; s?: string; img?: string; x?: string };
const articles = (searchIndex as NewsArticle[]).filter((item) => item.k === "news");
export function generateStaticParams() { return articles.map((item) => ({ id: item.u })); }
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const article = articles.find((item) => item.u === id); if (!article) notFound();
  const division = article.d ? divisionMap[article.d] : undefined;
  return <><PageHero title={article.t} eyebrow={division?.name || "News"} lead={article.m} image={article.img}/><section className="section"><article className="wrap prose"><p className="eyebrow">Official update</p><h2>{article.t}</h2><p>{article.s}</p>{article.x && <p>{article.x.slice(0, 700)}.</p>}<p className="muted">This article is reproduced from the structured content supplied in the approved prototype handoff.</p></article></section></>;
}
