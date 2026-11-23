import divisionsData from "@/content/divisions.json";
import publicationsData from "@/content/publications.json";
import archiveData from "@/content/publications-archive.json";
import newsData from "@/content/news.json";
import eventsData from "@/content/events.json";
import pressData from "@/content/press-releases.json";
import officersData from "@/content/officers.json";
import albumsData from "@/content/photo-albums.json";
import videosData from "@/content/videos.json";
import linksData from "@/content/key-links.json";
import carouselData from "@/content/home-carousel.json";
import aboutData from "@/content/about-ssd.json";
import navigationData from "@/content/navigation.json";
import catalogueData from "@/content/catalogue-sdg-env-brics.json";
import contactTreeData from "@/content/contact-publication-tree.json";
import searchData from "@/content/search-index.json";

export type DivisionId = "sdg" | "sws" | "env" | "brics";
export type Division = {
  id: DivisionId; name: string; slug: string; color: string; tint: string;
  intro: string; sections: { title: string; points: string[] }[]; tagline: string;
  summary: string; keyFigure: { value: string; label: string }; flagship: string;
  image: string; dashboard?: string;
};
export type Publication = { id: string; division: DivisionId; type: string; year: number; title: string; meta: string[]; coverImage?: string };
export type Release = { id: string; unit: DivisionId; kind: string; title: string; date: string; url?: string | null; doc?: string | null; fmt?: string; size?: string };
export type CatalogueItem = { code?: string; name: string; type: string; div: DivisionId; group?: string; geo?: string; freq?: string; src?: string; pub?: string; pubid?: string; dash?: boolean };

export const divisions = divisionsData as Division[];
export const publications = publicationsData as Publication[];
export const publicationArchive = archiveData as Release[];
export const news = newsData as Release[];
export const events = eventsData;
export const pressReleases = pressData as Release[];
export const officers = officersData;
export const photoAlbums = albumsData;
export const videos = videosData;
export const keyLinks = linksData;
export const carousel = carouselData;
export const about = aboutData;
export const navigation = navigationData;
export const catalogue = catalogueData as Record<string, CatalogueItem>;
export const contactTree = contactTreeData;
export const searchIndex = searchData;

export const divisionMap = Object.fromEntries(divisions.map((d) => [d.id, d])) as Record<DivisionId, Division>;
export const divisionBySlug = Object.fromEntries(divisions.map((d) => [d.slug, d])) as Record<string, Division>;
export const imagePath = (path?: string) => path ? `/${path.replace(/^\//, "")}` : "/img/home_hero.jpg";
export const formatDate = (value: string) => new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${value}T00:00:00`));

export function getPublication(id: string) { return publications.find((p) => p.id === id); }
export function getDivisionPublications(id: DivisionId) { return publications.filter((p) => p.division === id).slice(0, 4); }
