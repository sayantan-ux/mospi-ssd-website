import { PageHero } from "./ui";
export function InfoPage({title,lead,children}:{title:string;lead:string;children:React.ReactNode}){return <><PageHero title={title} lead={lead}/><section className="section"><div className="wrap prose">{children}</div></section></>}
