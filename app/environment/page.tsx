import { DivisionPage } from "@/components/division-page"; import { divisionMap } from "@/lib/content";
export const metadata={title:"EnviStats India"}; export default function Page(){return <DivisionPage division={divisionMap.env}/>}
