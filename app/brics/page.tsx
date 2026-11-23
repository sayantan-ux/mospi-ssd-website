import { DivisionPage } from "@/components/division-page"; import { divisionMap } from "@/lib/content";
export const metadata={title:"BRICS Statistics"}; export default function Page(){return <DivisionPage division={divisionMap.brics}/>}
