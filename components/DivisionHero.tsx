// Division page hero, matched to the approved prototype.
// Usage: <DivisionHero data={heroes.find(h => h.division === 'sdg')!} />
// The artwork components in ./hero-art are generated from the prototype: use them as they are, do not redraw them.
// Import ./division-hero.css once globally (for Next.js App Router, in app/layout.tsx).
import * as React from 'react';
import SdgArt from './hero-art/SdgArt';
import SwsArt from './hero-art/SwsArt';
import EnvArt from './hero-art/EnvArt';
import BricsArt from './hero-art/BricsArt';

export type DivisionId = 'sdg' | 'sws' | 'env' | 'brics';

export interface DivisionHeroData {
  division: DivisionId;
  route: string;
  kicker: string;
  title: string;
  lead: string;
  breadcrumb: { label: string; href?: string }[];
  ctas: { label: string; href: string; style: 'primary' | 'outline' }[];
}

type LinkLike = React.ComponentType<{ href: string; className?: string; children: React.ReactNode }>;

const ART: Record<DivisionId, React.ComponentType> = { sdg: SdgArt, sws: SwsArt, env: EnvArt, brics: BricsArt };

const Arrow = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const PlainLink: LinkLike = ({ href, className, children }) => (
  <a href={href} className={className}>
    {children}
  </a>
);

/** Pass Next.js `Link` as the Link prop for client-side navigation. */
export default function DivisionHero({ data, Link = PlainLink }: { data: DivisionHeroData; Link?: LinkLike }) {
  const Art = ART[data.division];
  return (
    <section className={`dx acc-${data.division}`} id="s-overview">
      <div className="dx-bg" aria-hidden="true" />
      <div className="dx-wrap dx-grid">
        <div className="dx-copy">
          <nav className="ih-crumb" aria-label="Breadcrumb">
            {data.breadcrumb.map((c, i) => (
              <React.Fragment key={c.label}>
                {i > 0 && <i aria-hidden="true">/</i>}
                {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
              </React.Fragment>
            ))}
          </nav>
          <p className="dx-kick">{data.kicker}</p>
          <h1 className="dx-title">{data.title}</h1>
          <p className="dx-lead">{data.lead}</p>
          <div className="dx-cta">
            {data.ctas.map((c) => (
              <Link key={c.label} href={c.href} className={`dx-btn ${c.style === 'primary' ? 'dx-solid' : 'dx-ghost'}`}>
                {c.label}
                <Arrow />
              </Link>
            ))}
          </div>
        </div>
        <div className="dx-art">
          <Art />
        </div>
      </div>
    </section>
  );
}
