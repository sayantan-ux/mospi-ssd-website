"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { carousel, imagePath } from "@/lib/content";

export function HeroCarousel() {
  const [slide, setSlide] = useState(0); const [paused, setPaused] = useState(false);
  useEffect(() => { if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const timer = setInterval(() => setSlide((s) => (s + 1) % carousel.length), 7000); return () => clearInterval(timer); }, [paused]);
  return <section className="carousel" aria-roledescription="carousel" aria-label="Highlights" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
    <div className="carousel-track" style={{ transform: `translateX(-${slide * 100}%)` }}>{carousel.map((item, i) => <Link href={item.link} className="carousel-slide" key={item.id} aria-hidden={i !== slide} tabIndex={i === slide ? 0 : -1}><picture><source media="(max-width: 600px)" srcSet={imagePath(item.imageMobile)}/><img src={imagePath(item.image)} srcSet={`${imagePath(item.image)} 1x, ${imagePath(item.image2x)} 2x`} alt={item.alt}/></picture></Link>)}</div>
    <button className="carousel-arrow prev" aria-label="Previous slide" onClick={() => setSlide((slide - 1 + carousel.length) % carousel.length)}>‹</button><button className="carousel-arrow next" aria-label="Next slide" onClick={() => setSlide((slide + 1) % carousel.length)}>›</button>
    <div className="carousel-dots" aria-label="Choose slide">{carousel.map((item, i) => <button key={item.id} className={i === slide ? "active" : ""} onClick={() => setSlide(i)} aria-label={`Slide ${i + 1} of ${carousel.length}`} aria-current={i === slide}/>)}</div>
  </section>;
}
