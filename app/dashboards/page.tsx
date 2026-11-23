import { Catalogue } from "@/components/catalogue"; import { PageHero } from "@/components/ui";
export const metadata={title:"Dashboards"}; export default function Page(){return <><PageHero title="Dashboards" lead="Explore indicators, tables and interactive tools from each division."/><section className="section"><div className="wrap"><Catalogue/></div></section></>}
