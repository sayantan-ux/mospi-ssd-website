import Link from "next/link";
import { HeroCarousel } from "@/components/hero-carousel";
import { DivisionCard, PublicationCard, SectionHead } from "@/components/ui";
import { divisions, events, formatDate, news, publications } from "@/lib/content";
import { Icon } from "@/components/icons";

export default function Home() {
  return <>
    <HeroCarousel/>
    <section className="home-search"><div className="wrap"><form action="/search" className="large-search"><Icon name="search" size={26}/><label className="sr-only" htmlFor="home-q">Search the site</label><input id="home-q" name="q" placeholder="What statistics are you looking for?"/><button className="button">Search</button></form><div className="chips"><b>Popular</b>{["Sex ratio by State","SDG progress report","Women and Men in India","Forest accounts","BRICS JSP 2026"].map((q) => <Link key={q} href={`/search?q=${encodeURIComponent(q)}`}>{q}</Link>)}</div></div></section>
    <section className="section"><div className="wrap"><SectionHead eyebrow="Our divisions" title="Four divisions, one evidence base" lead="Each division compiles national statistics with ministries, States and international partners, and publishes them openly." action={<Link className="text-link" href="/about">About SSD <Icon name="arrow" size={18}/></Link>}/><div className="division-grid">{divisions.map((d) => <DivisionCard key={d.id} division={d}/>)}</div></div></section>
    <section className="section alt"><div className="wrap"><SectionHead eyebrow="Latest releases" title="New from the division" action={<Link className="text-link" href="/publications">All publications <Icon name="arrow" size={18}/></Link>}/><div className="publication-grid">{publications.slice(0,4).map((p) => <PublicationCard key={p.id} publication={p}/>)}</div></div></section>
    <section className="section"><div className="wrap"><SectionHead eyebrow="News and events" title="Latest from the division" lead="Releases, meetings and workshops from across the four divisions." action={<Link className="text-link" href="/news">All news and events <Icon name="arrow" size={18}/></Link>}/><div className="news-grid">{news.slice(0,5).map((item) => <article className="news-row" key={item.id}><p className="eyebrow">{item.kind} · {formatDate(item.date)}</p><h3>{item.url ? <a href={item.url}>{item.title}</a> : item.title}</h3></article>)}{events.slice(0,2).map((item) => <article className="news-row" key={item.id}><p className="eyebrow">Event · {formatDate(item.date)}</p><h3>{item.title}</h3><p>{item.place}</p></article>)}</div></div></section>
  </>;
}
