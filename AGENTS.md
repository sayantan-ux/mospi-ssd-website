# AGENTS.md: MoSPI Social Statistics Division website

You are building the production website for the Social Statistics Division (SSD) of the National Statistics Office, Ministry of Statistics and Programme Implementation (MoSPI), Government of India. The site covers four divisions: SDG Monitoring, Social and Welfare Statistics, EnviStats India and BRICS Statistics.

## Source of truth
- `/reference` holds the approved clickable prototype. Open `reference/index.html` in a browser (serve it with `npx serve reference`). Every page is a hash route, for example `index.html#about`, `#sdg`, `#dashboards`, `#contact`.
- Match the prototype's layout, spacing, colours, typography and behaviour exactly. When unsure, measure the prototype in the browser rather than guessing.
- `/content` holds all text and data as JSON, extracted from the prototype and mospi.gov.in. Never invent content. If something is missing, leave a clearly marked TODO and tell the user.
- `/docs/design-tokens.json` has the colour, radius, type and layout values. `/docs/page-specs.md` describes every page section by section.

## Stack
- Next.js (App Router) with TypeScript, Tailwind CSS, static export (`output: 'export'`) so it deploys to Netlify as plain files.
- No UI component libraries. Build small, reusable components ourselves.
- Content is read from `/content/*.json` at build time. No content hard-coded in components.

## Design rules (non-negotiable)
- Font: Noto Sans only, self-hosted (files in `reference/css/fonts`). Headings and body both use Noto Sans; hierarchy comes from size and weight.
- Colours: use the tokens. Navy `#0B1F3A`, primary `#1B4F9C`. Division accents: SDG `#1B4F9C`, Social and Welfare `#9E560C`, EnviStats `#1D704A`, BRICS `#A8432E`, each with its tint.
- Content width 1296px with 48px side padding on desktop.
- Subtle, minimal UI: no heavy shadows, thin 1px borders, generous white space. Consistency, alignment and hierarchy must be exact.
- Responsive at 390, 768, 1100 and 1440px. No horizontal scrolling at any width.
- Accessibility: WCAG 2.1 AA. Real buttons and links, visible focus states, keyboard navigation for menus, tabs and carousels, alt text on every image, `prefers-reduced-motion` respected.
- Written copy: plain, human language. Never use em dashes.

## Components to build (see the prototype for each)
TopBar, Masthead, MainNav with mega dropdowns (rail on the left, preview on the right), MobileMenu, SearchOverlay, HeroCarousel, PageHero (navy band and photo variants, with breadcrumb), DivisionCard, PublicationCard, NewsRow, FilterRail, Tabs, EnquiryForm, Footer.

## Working agreement
- Work one phase at a time (see `PROMPTS.md`). Keep each change small and reviewable.
- After each phase: run `npm run build` and `npm run lint`, fix all errors, and list what changed.
- Compare your page with the matching prototype route at 1440px and 390px before saying a phase is done.
- Do not add features, pages or content that are not in the prototype unless asked.
