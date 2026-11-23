# MoSPI SSD website

The default site is now the exact, self-contained Claude prototype supplied on 24 November 2026.

## Run the exact site

```bash
npm install
npm run dev
```

`npm run build` copies the byte-identical prototype to `out/index.html` for Netlify deployment. The source artifact is `exact-site/index.html`.

The earlier Next.js implementation remains under `app/`, `components/`, and `lib/` for a future component migration. Run it with `npm run build:next`. It is intentionally not the default build because it does not yet match the supplied prototype exactly.

## Original handoff notes

Everything needed to rebuild the approved prototype as a production website with OpenAI Codex.

## What's inside
| Path | What it is |
|---|---|
| `AGENTS.md` | Standing instructions Codex reads automatically: stack, design rules, working agreement |
| `PROMPTS.md` | The prompts to paste into Codex, one phase at a time (15 phases) |
| `reference/` | The full clickable prototype. Source of truth for design and behaviour |
| `content/` | All text and data as JSON (divisions, publications, news, catalogue, officers and more) |
| `docs/page-specs.md` | Every page described section by section |
| `docs/design-tokens.json` | Colours, division accents, radii, type sizes, layout width |
| `docs/poster-sources/` | Editable HTML sources for the three home carousel posters, and the script that renders them |

## Getting started
1. Install Node.js 22, Git and VS Code.
2. Install Codex: `npm i -g @openai/codex` (or `brew install --cask codex` on a Mac). Run `codex` and sign in with your ChatGPT account.
3. Unzip this pack, open the `mospi-ssd-website` folder in VS Code, and open a terminal there.
4. Run `git init && git add . && git commit -m "Handoff pack"`.
5. Look at the prototype first: `npx serve reference`, then open the address it prints.
6. Run `codex` in the folder and paste the Phase 0 prompt from `PROMPTS.md`. Continue phase by phase, committing after each.

## Content notes
- Content was taken from mospi.gov.in in November 2026. Headline figures and dates should be refreshed before launch.
- The About SSD statement ("We bring together India's social...") is draft copy and needs approval.
- `about-mospi.json` holds the Ministry content that is currently hidden on the About page, kept in case it is needed.
- Photographs in `reference/img` are prototype placeholders. Confirm usage rights or replace them with official MoSPI images before going live.
- The contact form in the prototype does not send anything. Wire it to Netlify Forms or the Ministry's own system.
