"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./icons";

const menu = [
  ["Home", "/"], ["About", "/about"], ["Dashboards", "/dashboards"],
  ["Publications", "/publications"], ["News and events", "/news"],
  ["Media", "/photos"], ["Key links", "/key-links"], ["Contact us", "/contact"],
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "/" && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) { e.preventDefault(); setSearch(true); }
      if (e.key === "Escape") { setSearch(false); setOpen(false); }
    };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, []);
  return <>
    <a className="skip-link" href="#main">Skip to main content</a>
    <header>
      <div className="topbar"><div className="wrap topbar-inner"><span>भारत सरकार&nbsp; | &nbsp;Government of India</span><div className="access-tools"><a href="#main">Screen reader access</a><span aria-label="Text size controls">A− &nbsp;A&nbsp; A+</span><button className="contrast" aria-label="Toggle high contrast">◐</button><span>EN&nbsp; / &nbsp;हिं</span></div></div></div>
      <div className="masthead"><div className="wrap masthead-inner">
        <Link className="brand" href="/"><img src="/img/emblem.png" alt="National Emblem of India"/><span><b>सांख्यिकी और कार्यक्रम कार्यान्वयन मंत्रालय</b><strong>Ministry of Statistics and Programme Implementation</strong><small>National Statistics Office</small></span></Link>
        <img className="d4d" src="/img/d4d.png" alt="Data for Development"/>
      </div></div>
      <nav className="mainnav" aria-label="Main navigation"><div className="wrap nav-inner">
        <div className={`nav-links ${open ? "is-open" : ""}`}>{menu.map(([label, href]) => <Link key={href} onClick={() => setOpen(false)} className={pathname === href || (href !== "/" && pathname.startsWith(href)) ? "active" : ""} href={href}>{label}</Link>)}</div>
        <button className="nav-search" onClick={() => setSearch(true)} aria-label="Search the site"><Icon name="search"/><span>Search</span><kbd>/</kbd></button>
        <button className="menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu"><Icon name={open ? "close" : "menu"}/></button>
      </div></nav>
    </header>
    {search && <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search"><div className="search-dialog"><button className="icon-button close-search" onClick={() => setSearch(false)} aria-label="Close search"><Icon name="close"/></button><h2>What are you looking for?</h2><form action="/search"><label className="sr-only" htmlFor="overlay-q">Search the site</label><div className="search-input"><Icon name="search"/><input id="overlay-q" autoFocus name="q" placeholder="Try ‘women and men’, ‘forest accounts’ or ‘SDG 5’"/><button className="button" type="submit">Search</button></div></form><p className="muted">Search publications, indicators, news, events and pages.</p></div></div>}
  </>;
}

export function SiteFooter() {
  return <footer><section className="alerts"><div className="wrap alerts-inner"><div><b>Get release alerts</b><span>One email on the day a new report or dataset is released. Nothing else.</span></div><form onSubmit={(e) => e.preventDefault()}><label className="sr-only" htmlFor="alert-email">Email address</label><input id="alert-email" type="email" placeholder="Email address" required/><button className="button light">Subscribe</button></form></div></section><div className="footer-main"><div className="wrap footer-grid"><div className="footer-brand"><img src="/img/emblem_white.png" alt="National Emblem of India"/><h2>Ministry of Statistics and Programme Implementation</h2><p>National Statistics Office<br/>Khurshid Lal Bhawan, Janpath<br/>New Delhi 110001</p><a href="mailto:cso.ssd-mospi@gov.in">cso.ssd-mospi@gov.in</a></div><FooterLinks title="Divisions" links={[["SDG Monitoring","/sdg"],["Social and Welfare Statistics","/sws"],["EnviStats India","/environment"],["BRICS Statistics","/brics"]]}/><FooterLinks title="Explore" links={[["Publications","/publications"],["Dashboards","/dashboards"],["News and events","/news"],["Who’s who","/whos-who"]]}/><FooterLinks title="Help" links={[["Contact us","/contact"],["Key links","/key-links"],["Accessibility","/accessibility"],["Sitemap","/sitemap"]]}/></div><div className="wrap legal">© 2026 Ministry of Statistics and Programme Implementation, Government of India <span>Last updated 9 November 2026</span></div></div></footer>;
}
function FooterLinks({ title, links }: { title: string; links: string[][] }) { return <div><h3>{title}</h3><ul>{links.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul></div>; }
