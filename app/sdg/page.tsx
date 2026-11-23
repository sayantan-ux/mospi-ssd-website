import { DivisionPage } from "@/components/division-page"; import { divisionMap } from "@/lib/content";
export const metadata={title:"SDG Monitoring"}; export default function Page(){return <DivisionPage division={divisionMap.sdg}/>}
