import type { Metadata } from "next";
import "./globals.css";
import "@/components/division-hero.css";
import { SiteFooter, SiteHeader } from "@/components/site-shell";

export const metadata: Metadata = { title: { default: "Social Statistics Division · MoSPI", template: "%s · MoSPI" }, description: "Social Statistics Division, National Statistics Office, Ministry of Statistics and Programme Implementation, Government of India" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SiteHeader/><main id="main">{children}</main><SiteFooter/></body></html>;
}
