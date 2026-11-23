import Link from "next/link";
import { Division, getDivisionPublications } from "@/lib/content";
import { PageHero, PublicationCard, SectionHead } from "./ui";

const aboutTitles: Record<string,string> = { sdg: "The National Indicator Framework", sws: "Leaving no one behind", env: "Environmental-economic accounting", brics: "The BRICS Joint Statistical Publication" };
export function DivisionPage({ division }: { division: Division }) {
  const pubs = getDivisionPublications(division.id);
  return <>
    <PageHero title={division.tagline} lead={division.summary} eyebrow={division.name} image={division.image} accent={division.color}><Link className="button" href="#about-division">About the division</Link><Link className="button secondary" href="/dashboards">Explore the data</Link></PageHero>
    <section className="section" id="about-division"><div className="wrap content-grid"><div className="prose"><p className="eyebrow">About the division</p><h2>{aboutTitles[division.id]}</h2><p>{division.intro}</p>{division.sections.map((section) => <div key={section.title}><h3>{section.title}</h3><ul>{section.points.map((point) => <li key={point}>{point}</li>)}</ul></div>)}</div><aside><div className="stat-card" style={{ "--accent": division.color, "--tint": division.tint } as React.CSSProperties}><strong>{division.keyFigure.value}</strong><p>{division.keyFigure.label}</p></div></aside></div></section>
    <section className="section alt"><div className="wrap"><SectionHead eyebrow="Documents" title="Latest publications" action={<Link className="text-link" href={`/publications?division=${division.id}`}>All publications</Link>}/><div className="publication-grid">{pubs.map((p) => <PublicationCard key={p.id} publication={p}/>)}</div></div></section>
    <section className="section"><div className="wrap data-cta" style={{ "--accent": division.color, "--tint": division.tint } as React.CSSProperties}><div><p className="eyebrow">Explore the data</p><h2>Find indicators, tables and dashboards</h2><p>Browse the division’s catalogue and open available interactive tools.</p></div><div className="hero-actions">{division.dashboard && <a className="button" href={division.dashboard}>Open dashboard</a>}<Link className="button secondary" href={`/dashboards?division=${division.id}`}>Browse catalogue</Link></div></div></section>
    <section className="contact-strip" style={{ "--accent": division.color } as React.CSSProperties}><div className="wrap"><div><p className="eyebrow">Contact</p><h2>Questions about {division.name}?</h2></div><Link className="button" href={`/contact?division=${division.id}`}>Send an enquiry</Link></div></section>
  </>;
}
