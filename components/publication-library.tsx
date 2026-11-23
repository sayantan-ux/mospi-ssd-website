"use client";
import { useMemo, useState } from "react";
import { Publication, divisions } from "@/lib/content";
import { PublicationCard, EmptyNote } from "./ui";
export function PublicationLibrary({ items }: { items: Publication[] }) {
  const [query,setQuery]=useState(""); const [division,setDivision]=useState(""); const [year,setYear]=useState("");
  const results=useMemo(()=>items.filter(p=>(!division||p.division===division)&&(!year||String(p.year)===year)&&(!query||p.title.toLowerCase().includes(query.toLowerCase()))),[items,query,division,year]);
  return <div className="library-layout"><aside className="filter-rail"><h2>Filter publications</h2><label>Search<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Title or keyword"/></label><label>Division<select value={division} onChange={e=>setDivision(e.target.value)}><option value="">All divisions</option>{divisions.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></label><label>Year<select value={year} onChange={e=>setYear(e.target.value)}><option value="">All years</option>{[2026,2025,2024,2023].map(y=><option key={y}>{y}</option>)}</select></label><button className="text-button" onClick={()=>{setQuery("");setDivision("");setYear("")}}>Clear filters</button></aside><div><p className="results-count"><b>{results.length}</b> publications</p>{results.length?<div className="publication-grid library-grid">{results.map(p=><PublicationCard key={p.id} publication={p}/>)}</div>:<EmptyNote>No publications match these filters.</EmptyNote>}</div></div>;
}
