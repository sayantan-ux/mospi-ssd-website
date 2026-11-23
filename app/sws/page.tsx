import { DivisionPage } from "@/components/division-page"; import { divisionMap } from "@/lib/content";
export const metadata={title:"Social and Welfare Statistics"}; export default function Page(){return <DivisionPage division={divisionMap.sws}/>}
