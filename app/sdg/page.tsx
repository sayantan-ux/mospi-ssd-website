import Link from "next/link";
import DivisionHero, { type DivisionHeroData } from "@/components/DivisionHero";
import { DivisionPage } from "@/components/division-page";
import heroes from "@/content/division-heroes.json";
import { divisionMap } from "@/lib/content";

const data = (heroes as DivisionHeroData[]).find((hero) => hero.division === "sdg")!;
export const metadata = { title: "SDG Monitoring" };
export default function Page() { return <><DivisionHero data={data} Link={Link}/><DivisionPage division={divisionMap.sdg}/></>; }
