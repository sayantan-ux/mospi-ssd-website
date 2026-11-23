# Page specs

Routes below are the production URLs. The prototype route to compare against is in brackets.

## Global
- **Top bar** (navy): "भारत सरकार | Government of India" on the left; screen reader, text size (A- A A+), contrast toggle and EN / हिं switch on the right.
- **Masthead**: national emblem, Data for Development mark, Ministry name in Hindi and English, "National Statistics Office". Log in and Sign up on the right.
- **Main nav** (sticky): Home, About ▾, Dashboards, Documents ▾, News and events ▾, Media ▾, Key links ▾, Contact us. Search field on the right with a "/" shortcut; it collapses to an icon below 1320px. A blue underline slides to the active item.
- **Dropdowns**: full width. Left rail lists destinations with icons; hovering or focusing one previews it on the right (title, one quiet text link, one block of content). No shadows, no divider under the title. Key links shows a 3×3 grid of portals instead of a rail. Esc closes, arrow keys move.
- **Mobile** (below 960px): Menu button opens a full-screen sheet with collapsible sections; Dashboards and Contact us are direct links.
- **Search overlay**: understands everyday words (synonyms, typos), groups results by type, Enter opens the highlighted result or the full results page.
- **Footer**: release alerts sign-up, Ministry lockup with address and email, link columns, legal row.
- **Page hero** for internal pages: breadcrumb, title (48px), one-line lead, then the page's own tools or tabs sitting on the bottom edge. Navy band variant for standard pages; photo variant for division pages.

## Home `/` [#home]
1. Hero carousel: full width, 3:1, three SSD poster images (`content/home-carousel.json`), each with a mobile 4:3 version. Arrows left and right, dots centred at the bottom, autoplay every 7s, infinite loop, pauses on hover, swipe on touch. Each poster links to its page.
2. Search bar: large rounded field with live suggestions and five popular search chips.
3. Our divisions: four reveal cards (photo, name, one line; on hover a description and "Explore the division" rise in; always visible on touch).
4. Latest releases: four newest publications.
5. Latest from the division: news and events.
6. Release alerts sign-up (part of the footer).

## About SSD `/about` [#about]
1. Hero: navy with four thin arcs in the division colours; left text (breadcrumb, kicker, "Social Statistics Division", lead, two facts); right, four arched photo windows at staggered heights that scroll to each division's row.
2. Who we are: two columns. Left: large statement. Right: mandate sentence, three framework tags, "Where we sit" vertical ladder.
3. Four divisions: warm background, alternating image left/right rows. Image on a tinted panel with a key-number card; text with "Division 01", name, summary, flagship publication with small cover, primary "Explore the division" button in the division colour and a data link.
4. Talk to the division: left contact details and "Send an enquiry"; right nodal officers list and "Full who's who".
Headings on this page are left-aligned.

## Division pages `/sdg`, `/sws`, `/environment`, `/brics` [#sdg etc.]
1. Photo hero with breadcrumb, headline, lead, two buttons.
2. About the division: description plus up to four "What we do" points.
3. Latest publications: four cards, "All publications" opens the library filtered to that division.
4. Explore the data: dashboard and catalogue links.
5. Contact strip.

## Documents
- **Publications** `/publications` [#publications]: library with filters on the left (division, type, year), sort, grid and list views.
- **Publication detail** `/publications/[id]` [#pub-…]: cover, details, downloads, and "Have a question about this publication?" which opens Contact with the publication preselected.
- **Press releases** `/press-releases` [#press-releases]: table with division tabs.

## News and events `/news` [#news], article pages [#news-…]
## Media `/photos`, `/videos` [#photos, #videos]
## Key links `/key-links` [#links]

## Dashboards `/dashboards` [#dashboards]
The data catalogue. Divisions are tabs in the hero (no "All" tab). Filter rail on the left changes with the tab: SDG (Goal, Coverage), EnviStats (Theme, Type, Coverage), BRICS (Theme), Social and Welfare (Publication, Chapter, Geographic level, Dashboard). Search above the results. Social and Welfare tables with a dashboard open it full screen with only a back button (`reference/dash/sws-explorer.html`).

## Contact us `/contact` [#contact]
Four numbered steps; steps 2 to 4 appear after an enquiry type is chosen.
1. Enquiry type: six cards.
2. Tell us more: fields change with the type. Publication enquiries cascade Publication → Chapter → Table (`content/contact-publication-tree.json`), plus page number, with a confirmation line.
3. Message (with counter) and optional file.
4. Details: name and email required.
Inline errors plus an error summary at the top. Success view shows reference number, reply-by date (five working days) and the team it went to. Sidebar: email (copy), address, response time, links to Who's who, RTI and portal log in.

## Who's who `/whos-who` [#whos-who]
Table of 21 officers from `content/officers.json`.
