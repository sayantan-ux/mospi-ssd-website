# Prompts for Codex, phase by phase

Paste one prompt at a time. After each phase, check the result in the browser (`npm run dev`), compare it with the prototype, then commit:
`git add . && git commit -m "Phase N: <name>"`

---

## Phase 0: Read the project
Read AGENTS.md, docs/page-specs.md and docs/design-tokens.json. Serve /reference with `npx serve reference` and look through every route listed in page-specs.md. Then give me a short plan of the components and routes you will build. Do not write code yet.

## Phase 1: Project setup and tokens
Set up a Next.js App Router project with TypeScript, Tailwind CSS, ESLint and static export, in the root of this folder (keep /reference, /content and /docs untouched). Add the Noto Sans font files from reference/css/fonts as self-hosted fonts. Turn docs/design-tokens.json into Tailwind theme values and CSS variables, including the four division accents and tints. Create a /styleguide page showing colours, type sizes, buttons and form fields so I can check them.

## Phase 2: Layout shell
Build the global layout from the prototype: TopBar, Masthead, sticky MainNav, Footer with the release alerts sign-up. Match spacing and sizes at 1440px and 390px. Add the MobileMenu below 960px. Use content/navigation.json for the menu items.

## Phase 3: Mega dropdowns
Build the dropdowns for About, Documents, News and events, Media and Key links exactly as in the prototype: full width, left rail with icons, preview on the right that changes on hover and focus, one quiet link next to the preview title, no shadows and no divider. Key links is a 3×3 portal grid. Support hover with small delays, click, Esc, arrow keys and focus trapping. Dashboards and Contact us are plain links.

## Phase 4: Content layer
Create typed loaders for every file in /content. Add TypeScript types for divisions, publications, press releases, news, events, albums, videos, links, officers, catalogue items and the contact publication tree. Fail the build with a clear message if a file is malformed.

## Phase 5: Home page
Build the home page: HeroCarousel (posters from content/home-carousel.json, srcset and mobile images, arrows, centred dots, 7s autoplay, infinite loop, pause on hover, swipe, keyboard, reduced motion), the search bar with suggestions and popular chips, Our divisions reveal cards, Latest releases and Latest from the division.

## Phase 6: Search
Build the SearchOverlay (opened by the nav field and "/") and a /search results page, using content/search-index.json. Port the semantic matching from reference/js/nav-search.js (synonyms, typo tolerance, scoring, "Understood as" chips).

## Phase 7: About SSD
Build /about from content/about-ssd.json and content/divisions.json, following the About SSD section of page-specs.md: arched-window hero, Who we are, alternating division rows, Talk to the division.

## Phase 8: Division pages
Build /sdg, /sws, /environment and /brics from one shared template using content/divisions.json and the publications data.

## Phase 9: Documents
Build /publications (filters, sort, grid and list views), /publications/[id] detail pages with the "Have a question" link, and /press-releases with division tabs.

## Phase 10: News, Media, Key links, Who's who
Build /news with filters, article pages, /photos, /videos, /key-links and /whos-who.

## Phase 11: Dashboards
Build /dashboards as the data catalogue with division tabs and the filter rail that changes per tab, as in page-specs.md. Use content/catalogue-sdg-env-brics.json. For Social and Welfare Statistics, embed reference/dash/sws-explorer.html for the table catalogue and dashboards (copy it to /public/dash).

## Phase 12: Contact us
Build /contact: the four-step enquiry form, the Publication → Chapter → Table cascade from content/contact-publication-tree.json, validation with inline errors and an error summary, the success view and the sidebar. Submitting can post to a Netlify Form for now.

## Phase 13: Quality pass
Run a full check: `npm run build`, lint, an accessibility audit (axe or Lighthouse) on every route, responsive checks at 390, 768, 1100 and 1440px, and broken-link checks. Fix everything and give me a summary.

## Phase 14: Deploy
Add a netlify.toml for the static export, with a rule so direct links and refreshes work. Tell me the steps to connect the GitHub repository to Netlify.

---

## Tips
- Paste screenshots of the prototype and of Codex's version side by side when something looks off, and say exactly what differs.
- If Codex drifts from the design, remind it: "Match /reference exactly, see AGENTS.md."
- Use `/status` to see the session settings and `/model` to change model or reasoning effort.
