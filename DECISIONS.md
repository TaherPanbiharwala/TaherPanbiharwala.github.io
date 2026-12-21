# Portfolio site: decisions and changes

**Date:** 2026-12-14 · **Owner:** Taher Panbiharwala  
**Consolidated from:**
- Claude Doc: `Portfolio site: decisions and changes` (rev 29 — https://claude.ai/artifact/9oVMZvRgGz7uXUWuXnAAXh)
- Claude Project Memory: `~/.claude/projects/-Users-taherpanbiharwala-Desktop-Portofolio-/memory/`

---

## Current state

The portfolio includes dedicated EgoAnnotate and CompanyBrain walkthroughs. GitHub Actions deploys the site when changes are pushed to `main`; check Git and the workflow for the current commit and deployment status.

Recent work includes the revised About and Projects pages, summer school navigation, the expanded EgoAnnotate story, and the new CompanyBrain walkthrough.

| Item | Status |
| --- | --- |
| Live site | [taherpanbiharwala.github.io](https://taherpanbiharwala.github.io), published by GitHub Actions from `main` |
| Deployment | Check the latest GitHub Actions run for the build and deployment status |
| Website updates | The simpler academic-style home page, updated bio/research interests/internship line, `/projects` page, profile photo, updates removed, new share image, NUS and UTC summer schools with photos and `/experience/*` pages, `Deepfake Detection` and `CrazyWorld VR` as main projects, and `DECISIONS.md` |
| Repository | [TaherPanbiharwala/TaherPanbiharwala.github.io](https://github.com/TaherPanbiharwala/TaherPanbiharwala.github.io), public, branch `main` |
| Project folder | `~/Desktop/Portofolio ` (the name ends with a space) |
| Run it locally | `npm run dev`, then open http://localhost:4321 |
| Deploy | Commit and push to `main`. The workflow `.github/workflows/deploy.yml` then builds and publishes the site. This happens only when you say so |

---

## Ground rules

These rules apply to every change, in every session, until you change them.

| Rule | Set on | Why |
| --- | --- | --- |
| Keep every install, cache and download inside the project folder (`.tooling/`, `tools/.venv/`). Nothing is installed globally (`UV_CACHE_DIR`, `UV_PYTHON_DOWNLOADS=never`, `.npmrc` → `.tooling/npm-cache`, `HF_HOME`, `fastembed cache_dir`; reuse system Node 22, uv, ffmpeg, git, gh) | Dec 12 | Your first instruction, before any coding ("make a python venv or use some other env so that you don't download files on my computer directly") |
| Commit, push or deploy only after you say so | Dec 12 | You decide what changes and when it goes live |
| Light theme only: no dark mode and no theme toggle (video players keep a dark "monitor" frame deliberately) | Dec 12 | You said the light mode looks much better |
| No code, JSON or raw data tables on any page. Use short plain readouts, and link to GitHub or Hugging Face for raw files (a BibTeX copy button is fine without showing the code) | Dec 12 | "No one will read the code here" — visitors skim |
| Plain, concrete wording: facts in the first person, with no slogans, taglines or typing animations | Dec 13 | Lines like "holds up outside the notebook" say nothing |
| Never show the dataset's total minutes (16.8) anywhere on the site (keep `stats.totals.minutes` in data, never render it) | Dec 12 | You describe it elsewhere as about 30 minutes, and the small figure undersells it |
| No updates section or updates page (`/updates`, home section, nav link, data collection all removed) | Dec 13 | You asked for it to be removed everywhere |
| Same colours and fonts, no decoration | Dec 13 | Chosen when the home page was simplified |

**Explicitly deferred (do not build unless asked):**
- Hand-tracking hero with webcam MediaPipe
- "Ask Taher" AI assistant (you said no)
- Command palette (`⌘K`) / terminal
- Blog
- Additional microsites for AI Waiter or Plant Disease

**Tooling & workflow gotchas:**
- **Trailing space in folder name:** The project folder ends with a space (`~/Desktop/Portofolio `). Lighthouse's `--chrome-flags` splits on spaces, so an absolute `--user-data-dir=$PWD/...` broke and wrote a stray profile to `~/Desktop/Portofolio` (moved into `.tooling/cache/stray-chrome-profile`). Always use a relative path (`--user-data-dir=.tooling/cache/lh-profile`) from inside the project folder, and never `cd` to the path without the trailing space.
- **Dev server cache after editing `src/data/skills.ts`:** Restart the Astro dev server after adding or editing skill IDs, or it keeps the old skill enum and silently drops projects using new skill IDs.
- **Trip photos provenance:** Originals live in `.tooling/downloads/trip-photos/` (from `~/Downloads/WhatsApp Image 2026-12-13 at 12.0x`); the uncropped profile photo original is in `.tooling/downloads/photo/original.jpg`.

---

## Where things live

The site has 12 content pages plus a redirect from `/experience`: home, Projects, Résumé, the EgoAnnotate and CompanyBrain project sites, four standard project pages, two summer-school pages, and a 404 page.

| To change | Edit |
| --- | --- |
| Name, the line under it, bio paragraphs, research interests, internship line, contact links, education | `src/data/profile.ts` |
| Your photo | `src/assets/profile/photo.jpg` (the uncropped original is in `.tooling/downloads/photo/`) |
| About page | `src/pages/index.astro` and `src/components/home/Intro.astro` |
| Education and experience on About | `src/components/home/Background.astro`; official logo assets and sources in `public/logos/` |
| The six main projects: title, summary, results, links, dates | `src/content/projects/`: `egoannotate.md`, `companybrain.md`, `plant-disease.md`, `ai-waiter.md`, `deepfake-detection.md`, `crazyworld-vr.md` |
| Projects page | `src/pages/projects/index.astro` |
| "More projects" list (9 shown, `Etch-A-Sketch` hidden) | `src/content/archive.json` (`npm run sync:github` adds new public repos there as hidden) |
| Xibotix internship | `src/content/experience/xibotix.md` |
| Summer-school pages: your write-up, dates and photo captions | `src/content/summer-schools/nus.md` and `src/content/summer-schools/utc.md` (write-up goes below the closing `---` line) |
| Summer-school photos | `src/assets/summer-schools/nus/` and `src/assets/summer-schools/utc/` (JPG, PNG, or WebP; rendered in file-name order) |
| Résumé page and PDF | `src/pages/resume.astro` and `public/resume/Taher_Panbiharwala_Resume.pdf` |
| EgoAnnotate project site | `src/pages/projects/egoannotate.astro` and `src/components/egoannotate/`. Its clips and numbers come from `npm run data:ego` (`tools/prepare_egoannotate.py`); eval numbers live in `src/data/egoannotate/eval.ts` |
| CompanyBrain project site | `src/pages/projects/companybrain.astro`; project metadata and `microsite` tier in `src/content/projects/companybrain.md` |
| The other four project pages | One shared template, `src/pages/projects/[slug].astro`, filled from each project's `.md` file |
| Skills list (résumé and project pages) | `src/data/skills.ts` |
| Navigation and footer | `src/components/site/Nav.astro` and `src/components/site/Footer.astro` |
| Colours and fonts | `src/styles/global.css` |
| Link-preview image | `tools/og/og.html`, rendered to `public/og.png` |

---

## Recent project-page changes

### EgoAnnotate

- Restructured the project as a guided story, with an overview pipeline near the top and sections covering data collection, preparation, hand annotation, caption generation, evaluation, and release.
- Simplified technical explanations and evaluation card captions; removed the dataset explorer, detailed merging demonstration, evaluation-tool screenshots, file listing, and other sections the owner no longer wanted.
- Added automatic muted playback for the hero and camera-rig examples, a caption-layer slider, linked Zainab Barwaniwala’s name to her LinkedIn, and updated the Hugging Face and GitHub release links and logos.
- The latest committed EgoAnnotate revision is `fca601c` (`Refine EgoAnnotate project story`). Verify the GitHub Actions workflow separately for the current deployment status.

### CompanyBrain walkthrough

- Added a dedicated walkthrough at `/projects/companybrain`, with a clickable pipeline, chapter navigation, examples of hybrid search and cited answers, a workspace-permissions illustration, and engineering decisions. The examples are illustrative, not live responses.
- Described Google Drive and direct uploads as inputs; meeting notes, messages, and tickets are described as content types rather than additional implemented connectors.
- Documented the LongMemEval-S retrieval results: 91.46% strict Recall-All@5, 97.56% any-session recall@5, 94.31% evidence recall@5, and 500 questions. These are retrieval results, not generated-answer accuracy. Search latency is listed separately.
- Astro checks and the production build passed. Desktop and mobile layouts and a keyboard-operated pipeline link were reviewed. Check Git and the deployment workflow for the current publication status.

---

## Decisions

The standing rules under *Ground rules* are not repeated here. Newest first; recent project-page changes are recorded above.

| Date | Decision | Why | Status |
| --- | --- | --- | --- |
| Dec 14 | Use robot perception in place of robot learning across the site | Your wording preference | In force |
| Dec 14 | Compact background on About: VIT centred above Xibotix, NUS and UTC, using official logos; no Experience tab | Your approved preview; summer-school detail pages remain linked | In force |
| Dec 14 | `Research interests:` set to `Embodied AI, Robot Learning, Video Understanding, Vision-Language Models, and Multimodal Learning` | Your choice — tightens focus around physical AI, robotics, and multimodal video | In force |
| Dec 14 | `Research interests:` line restored below the bio (`egocentric video, robot-learning data, video understanding, retrieval-augmented generation, LLMs on edge devices`) | Your request — matches the academic homepage layout (list updated later on Dec 14) | Replaced |
| Dec 14 | Internship line: `"I'm looking for internships in robot learning, video understanding, and applied LLM systems. If you're working on something similar, feel free to reach out by email."` | Your choice (Option 4 without `egocentric`, keeping `video understanding` broad) | In force |
| Dec 14 | Xibotix bio paragraph updated with VIT TBI startup context, IIT Bombay Techfest demo, RAG + Qwen 2.5 / `llama.cpp` stack, and `3–5 seconds to 1.5–3 seconds` latency reduction | Your choice — aligns bio with résumé PDF and repo README | In force |
| Dec 14 | Bio names `"public dataset on Hugging Face"` and links `"Hugging Face"` directly to the EgoAnnotate dataset | Your choice (Option 1) — makes it immediately clear where the dataset is published | In force |
| Dec 14 | Bio projects paragraph expanded: `EgoAnnotate` and `CompanyBrain` in two sentences, detailing CompanyBrain's ingestion, keyword + vector search, citations, and database-enforced workspace permissions | Your choice (Option 1) — balances CompanyBrain's depth with EgoAnnotate | In force |
| Dec 14 | Bio updated: opens with `VIT Vellore` (plain text) and `"translate human movement to robots"`, lists `"My recent projects are"` (`EgoAnnotate` and `CompanyBrain`, dropping smaller projects), includes both 2024 summer schools, and removes the `Interests:` line | Your choices — keeps copy concise, plain, and up to date (projects sentence expanded later on Dec 14) | Replaced |
| Dec 14 | Internship line: `"I'm looking for internships in robot learning and video understanding."` | Your choice (replaced later on Dec 14) | Replaced |
| Dec 14 | Summer-school headings on the home page use short name + place (`VR summer school, UTC Compiègne, France` and `Summer school, NUS Singapore`), while `/experience/<id>` keeps the full university name | Your request — makes the short name and location scannable on the home page without duplicating the place line on the detail page | In force |
| Dec 14 | Deepfake Detection's results and data follow your résumé and the GitHub repo; where the deck disagrees, the repo wins | Your request. The repo's notebook is the record of what was actually run (`19,202` train / `2,200` val at `256×256`, M1; `94.43%` test / `88.9%` val from résumé + README) | In force |
| Dec 14 | Your Deepfake Detection teammates are not named on the site; the pages say "a team of five" | Your choice | In force |
| Dec 14 | No images from the Deepfake Detection deck go on the site; the project keeps its thumbnail drawing | The face grids show real people, including children; the notebook screenshots are code; the architecture figure is from the MesoNet paper | In force |
| Dec 14 | Deepfake Detection is credited as Team 8's project, a team of five, and its write-up says "we" | Your team's deck lists five members | In force |
| Dec 14 | The web résumé lists only the projects on your PDF, so the two new projects (`Deepfake Detection`, `CrazyWorld VR`) are not on it | Your choice: the web résumé keeps matching your PDF | In force |
| Dec 14 | Deepfake Detection and CrazyWorld VR are main projects, so the home page shows six | Your choice | In force |
| Dec 14 | Each summer school has its own page (`/experience/nus`, `/experience/utc`): your write-up, the project built there and your photos | Your choice: one page per school | In force |
| Dec 14 | The NUS summer school (Jun – Jul 2024) and the UTC VR summer school (Jul 2024) are in Experience & education | You asked for both. Dates and project details come from your older résumé (`~/Downloads/TAHER PANBIHARWALA (2).pdf`) | In force |
| Dec 13 | Internship line: `"I'm looking for internships in robot-learning data and video understanding."` | Your deck's wording, as a plain sentence (replaced Dec 14) | Replaced |
| Dec 13 | The phone number appears only on the résumé page and PDF | The big contact block left the home page | In force |
| Dec 13 | Everything else is on separate pages: a Projects page (`/projects`) with a "More projects" list | Your choice, as on the reference site | In force |
| Dec 13 | All four main projects are on the home page: EgoAnnotate, CompanyBrain, Plant Disease, AI Waiter | Your choice. Replaced on Dec 14 by six main projects | Replaced |
| Dec 13 | The home page is organised like `agrawalamod.github.io`: intro, Selected projects, Experience & education | The old page was busy and its slogans said nothing | Replaced |
| Dec 13 | Your photo sits beside the bio, cropped to head and upper body | The reference site pairs the bio with a photo, and a full-length shot would be too small there | In force |
| Dec 13 | No updates anywhere: no home section, no updates page, no nav link | Your request | In force |
| Dec 13 | Vellore Institute of Technology is plain text, not a link | Your request | In force |
| Dec 13 | The bio opens with your own paragraph: B.Tech in CSE at Vellore Institute of Technology, graduating in 2027, interested in physical AI and in turning egocentric video into data that teaches robots to move | Your wording, written after we discussed a draft (replaced Dec 14) | Replaced |
| Dec 12 | Built with Astro and Tailwind, no React, plain Markdown write-ups, and Python data prep in a project venv | Fast, plain pages. MDX needs a newer Node than this Mac has | In force |
| Dec 12 | Hosting on GitHub Pages at `taherpanbiharwala.github.io`, from a public repo that deploys on every push to `main` (Note: `github-pages` environment needed a `main` branch policy added) | Free, and the same hosting as the reference site | In force |
| Dec 12 | Public details: photo, email (hidden from scrapers via `obfuscate.ts`), phone and a downloadable PDF résumé | Your choice | In force |
| Dec 12 | EgoAnnotate gets its own project site; the other projects share one standard page template | You want separate sites for some projects over time | In force |
| Dec 12 | The EgoAnnotate page uses no copyrighted stills, product photos or paper charts, and no frames from the held-back clips `GX010057` and `GX010061` | Copyright and privacy | In force |
| Dec 12 | Evaluation numbers come from your deck (Nov 2026) and keep its caveats (self-graded, preliminary) | They are in no public file | In force |
| Dec 12 | EgoAnnotate numbers come from the v1 release: `30,287` frames, `174` caption windows, `248` events, `130` labels, `3.5 GB`. The résumé page uses them too | The older `52,474` / `132` / `4.3 GB` counted clips that were not released | In force |
| Dec 12 | EgoAnnotate credit mirrors the dataset card: `"Pipeline by Taher Panbiharwala · dataset built with Zainab Barwaniwala"`, with both names in the citation & Dataset JSON-LD | It matches the Hugging Face card and its citation | In force |
| Dec 12 | A dark "research lab" look with a light toggle | Your first pick. Replaced the same day by light only | Replaced |
| Dec 12 | An updates timeline and an updates page | Your first pick. Removed on Dec 13 | Replaced |
| Dec 12 | An interactive hero with a skill map and rotating taglines, plus an interactive skill graph | From the first plan. The map was removed on Dec 12; the taglines and graph on Dec 13 | Replaced |
| Dec 12 | Internship line in your deck's wording: `"Open to internships in robot-learning data & video understanding."` | You asked for the deck's wording (replaced Dec 13 with plain sentence) | Replaced |

---

## Change log

The Dec 14 portfolio updates were deployed in commit `eda9e2b`. Subsequent local changes are being published to `main`. Newest first.

| Date | Change | Detail |
| --- | --- | --- |
| Dec 14 | Clearer hand landmark example | Replaced the hand diagram with the more readable open hand from GX010063, frame 2340; pinned the source frame in data preparation. |
| Dec 14 | Project detail section spacing reduced | Reduced spacing between EgoAnnotate chapters and between sections on standard project pages; restored a little space after reviewing the local version. |
| Dec 14 | EgoAnnotate hero simplified | Removed the project-site label and evaluation footnote; changed the hero count to 52,474 frame-level hand records as on the résumé. The caption result remains marked self-graded and preliminary. |
| Dec 14 | Plant Disease weighted F1 retained | Your choice: use 50.1% as stated in the résumé, despite the GitHub README reporting 47%. |
| Dec 14 | EgoAnnotate listing and web résumé aligned with PDF | Per your choice, use 52,474 hand records, 132 caption windows and 4.3 GB as in the PDF. The microsite’s v1 release data remains 30,287 records, 174 windows and 3.5 GB; these figures describe a different set and still need reconciliation. |
| Dec 14 | EgoAnnotate link label updated | Changed “Project site” to “Project page” on the project listing. |
| Dec 14 | Summer school project navigation updated | Project entries open the summer-school page, with the project section and link to details above the photos. Removed separate summer-school links from the project entries. |
| Dec 14 | AI Waiter live demo link removed | Removed the inactive deployment link from the project entry and page. |
| Dec 14 | Project separators and hover | Reverted compact Projects spacing, added a divider after each project and highlighted the entire row on hover or keyboard focus. |
| Dec 14 | Projects heading simplified | Removed the introductory sentence and redundant “Main projects” heading. |
| Dec 14 | More projects removed | Removed the smaller projects list from the Projects page, along with its introductory text. |
| Dec 14 | Footer simplified | Replaced the footer icons with a centred copyright line, following your reference. |
| Dec 14 | Summer school links removed from About | Removed the links under NUS and UTC in the background section. |
| Dec 14 | NUS logo spacing corrected | Limited the logo height so its entry aligns with Xibotix and UTC. |
| Dec 14 | About layout made more compact | Applied the approved preview: a wider column, tighter spacing and a larger profile photo. |
| Dec 14 | Contact invitation shortened | Changed the closing sentence to “Feel free to reach out.” |
| Dec 14 | Research interests punctuation updated | Removed the comma before “and Multimodal Learning.” |
| Dec 14 | Robot perception wording updated | Changed robot learning references across the bio, internship line, research interests, metadata and EgoAnnotate page. |
| Dec 14 | Contact links centred | Centred the Email, GitHub, LinkedIn, Hugging Face and CV links beneath the bio. |
| Dec 14 | Compact background added to About | Added education above three experience entries with official logos, removed Experience navigation and redirected `/experience` to `/#experience`; summer-school return links point there too. |
| Dec 14 | Xibotix bio wording updated | Described Manoo, its offline RAG pipeline and locally running quantized Qwen 2.5 model using your wording. |
| Dec 14 | EgoAnnotate bio updated | Used your wording to describe the pipeline and the 13 clips released as a public dataset. |
| Dec 14 | Bio projects formatted as bullets | Listed EgoAnnotate and CompanyBrain under “My recent projects are” for easier scanning. |
| Dec 14 | Navigation label simplified | Changed `résumé` to `resume` in the navigation. |
| Dec 14 | Experience page added | Moved Experience & education to `/experience`, added navigation and updated summer-school return links. Removed Selected projects from About; projects remain on `/projects`. |
| Dec 14 | Research interests updated | Updated `profile.interests` in `src/data/profile.ts` and Oxford-comma formatting in `src/components/home/Intro.astro` to render `Embodied AI, Robot Learning, Video Understanding, Vision-Language Models, and Multimodal Learning.` |
| Dec 14 | Research interests line added back | Restored `profile.interests` in `src/data/profile.ts` and rendered `Research interests:` in `src/components/home/Intro.astro` |
| Dec 14 | Internship status line elaborated | Updated `status` in `src/data/profile.ts` to `"I'm looking for internships in robot learning, video understanding, and applied LLM systems. If you're working on something similar, feel free to reach out by email."` |
| Dec 14 | Xibotix paragraph updated in bio | Updated `bio[2]` in `src/data/profile.ts` to add `winter 2025`, `VIT TBI startup`, `IIT Bombay Techfest`, RAG + `Qwen 2.5` via `llama.cpp`, and `3–5 seconds to 1.5–3 seconds` latency |
| Dec 14 | Bio wording polished | Updated `bio[0]` to `"how egocentric video datasets can translate human movement to robots"` and split CompanyBrain in `bio[1]` into two sentences (`"ingests a team's documents, meetings and files. It then combines keyword and vector search..."`) in `src/data/profile.ts` |
| Dec 14 | Added Hugging Face dataset link in bio | Updated `bio[1]` in `src/data/profile.ts` to say `"public dataset on Hugging Face"` and added `'Hugging Face'` to `LINKS` in `src/components/home/Intro.astro` pointing to `https://huggingface.co/datasets/TaherPanbiharwala/EgoAnnotate` |
| Dec 14 | CompanyBrain description expanded in bio | Updated `bio[1]` in `src/data/profile.ts` to describe CompanyBrain's document/meeting/file ingestion, keyword + vector search, citations, and database-enforced workspace permissions |
| Dec 14 | Bio and intro section updated | Updated `src/data/profile.ts` and `src/components/home/Intro.astro`: shortened college in bio to `VIT Vellore`, added training-datasets phrasing, changed projects opener to `"My recent projects are"` (dropping smaller projects), added NUS & France summer schools paragraph, removed `Interests:` line, and updated internship line to `"I'm looking for internships in robot learning and video understanding."` |
| Dec 14 | Summer-school home headings updated | `src/components/home/Background.astro` now renders `${s.data.short} ${s.data.place}` for summer-school rows (`VR summer school, UTC Compiègne, France` and `Summer school, NUS Singapore`) |
| Dec 14 | Deepfake Detection results matched to your résumé and GitHub | The result line is `94.43% test accuracy · 88.9% validation accuracy`. The data now follows the repo's notebook: `19,202` training and `2,200` validation images. The deck's `140,000` images, `90/10` split and Colab T4 were removed, since the repo shows none of them |
| Dec 14 | Deepfake Detection page rewritten from your team's deck | Sections on the problem, the Meso-4 model, training, results and the Flask demo, use cases and next steps; `Flask` added to skills (initially drafted with deck dataset numbers, then aligned to résumé + GitHub repo above) |
| Dec 14 | Team credit on the NUS entry and page | Both now say your team of five built the project, instead of you alone |
| Dec 14 | Photos added to both summer-school pages | UTC: the Louvre, the Eiffel Tower and Château de Chantilly. NUS: the campus, your Team 8 presentation, your certificate and Universal Studios Singapore. Each photo has a caption, which is also its alt text |
| Dec 14 | Photo layout | Portrait photos sit two to a row and landscape photos take the full width, uncropped. A click opens the full-size photo |
| Dec 14 | Two summer schools added to Experience & education | VR summer school at UTC, Compiègne (Jul 2024) and summer school at NUS, Singapore (Jun – Jul 2024). Each entry links to its page and its project |
| Dec 14 | New pages `/experience/nus` and `/experience/utc` | Each shows your write-up, the project built there and a grid of your photos. The grid stays hidden until the school's photo folder has photos in it |
| Dec 14 | Deepfake Detection and CrazyWorld VR made main projects | Project pages written from your older résumé and the repo READMEs, with new thumbnail drawings (`meso`, `ik`). Both left the "More projects" list |
| Dec 14 | Web résumé limited to the projects on your PDF | It still lists the same four projects as the PDF |
| Dec 14 | Two skills added | `XR Interaction Toolkit` and `Blender`, shown on the CrazyWorld VR page |
| Dec 13 | New first bio paragraph | Your wording on physical AI and robot learning, in `src/data/profile.ts` |
| Dec 13 | College link removed from the bio | Vellore Institute of Technology is now plain text |
| Dec 13 | Updates removed everywhere | The home section, the `/updates` page, the nav link, and the updates data and its content collection |
| Dec 13 | Photo added beside the bio | Cropped to head and upper body, and served as AVIF and WebP copies of 6–47 KB each |
| Dec 13 | Home page rebuilt in the reference site's layout | Intro, Selected projects, Experience & education. Removed: the animated hero and taglines, skill graph, latency chart, big contact block, grid backgrounds and section numbers |
| Dec 13 | New Projects page (`/projects`) | The main projects, then "More projects": smaller GitHub repos in a plain list |
| Dec 13 | New EgoAnnotate thumbnail | A real dataset frame (clip `GX010078`, frame `1555`) with its published hand skeleton drawn on it |
| Dec 13 | Navigation and footer simplified | The nav is `about · projects · résumé`, with your name as the brand on inner pages. The footer is the `©` line and three icons |
| Dec 13 | Links updated | `"all work"` became `"all projects"` on the project pages and the EgoAnnotate site. The 404 page lists home, projects and résumé |
| Dec 13 | Link-preview image redrawn | A plain card with your name, the line under it and your interests |
| Dec 13 | Unused code removed | The old home components, the skill-graph and tagline scripts, and the `d3-force` packages |
| Dec 13 | Housekeeping | Test runs had created a stray browser-profile folder on your Desktop. It was moved into the project's `.tooling/cache/stray-chrome-profile` |
| Dec 12 | Site deployed | A public repo was created with one commit, `cfbbb20`. GitHub Actions publishes the site on every push to `main` |
| Dec 12 | Skill map removed from the hero | Its drawing script, data file, Python generator and the `npm run data:skills` command were deleted |
| Dec 12 | All code removed from the EgoAnnotate site | JSON records became plain sentences. The JSON inspector, manifest viewer, 21-value table, Python snippet and visible BibTeX were removed; the copy button still copies the BibTeX |
| Dec 12 | A table and a quote removed from the EgoAnnotate site | The recording-setup table (Collect chapter), plus the "simplest idea" quote and the published-manifest panel (Clean chapter) |
| Dec 12 | Total minutes removed | `"16.8 min"` was taken out of four places on the EgoAnnotate site. The figure stays in the data but is never shown |
| Dec 12 | Internship line changed to your deck's wording | `"Open to internships in robot-learning data & video understanding."` |
| Dec 12 | EgoAnnotate project site built | 8 chapters from your deck and talk script, with real clips and hand landmarks. Its 22 MB of media loads one clip at a time. The two iPhone rig clips came from your Google Drive |
| Dec 12 | Site made light only | The theme toggle and dark colours were removed, and the favicon and link-preview image were redone in light |
| Dec 12 | First version of the site built | Home, résumé and project pages, checked in the browser with 9 bugs fixed. Lighthouse: performance 98 on mobile and 100 on desktop; accessibility, best practices and SEO 100 |

---

## Open items

22 items are open: 15 need your answer, 4 are for you to do outside the site, and 3 are clean-ups I can do when you say. (Checked items record questions already answered.)

### Needs your answer

- [x] Push the Dec 13 and Dec 14 website updates to `main` for GitHub Pages deployment.
- [ ] Write about the NUS and UTC summer schools. The photos are in, but each page has only a one-line opener so far (`src/content/summer-schools/nus.md` and `utc.md`).
- [ ] NUS programme name and dates: your certificate photo shows the **Global Academic Internship Programme**, **8–29 June 2024**. The site says `"Summer school"` and `Jun 2024 – Jul 2024`.
- [ ] Check the photo captions. Château de Chantilly was identified from the photo, and the Universal Studios Singapore photo was moved from the France batch to the NUS page.
- [x] Add Deepfake Detection and CrazyWorld VR to the web résumé and the PDF? — *Decided Dec 14: the web résumé stays as it is.*
- [x] Deepfake Detection credit: presentation photo shows Team 8. — *Settled Dec 14: pages now credit a team of five.*
  - [x] Name your four teammates on the Deepfake Detection page? — *Decided Dec 14: keep them unnamed. The pages say "a team of five".*
  - [ ] Your own part in Team 8's project, so the page can say what you did.
- [ ] Your older résumé also lists your IEEE RAS Club role (`Senior Core Member`, Dec 2024). Add it to Experience & education?
- [x] Research interests line: add `"physical AI"` or tweak the list (`egocentric video, robot-learning data, video understanding, retrieval-augmented generation, LLMs on edge devices`)? — *Settled Dec 14: updated to `Embodied AI, Robot Learning, Video Understanding, Vision-Language Models, and Multimodal Learning`.*
- [ ] RLHF line in the EgoAnnotate site's Why chapter: switch to the ImageNet comparison, use the reworded RLHF version, or keep it? (Your deck uses the same comparison.)
- [x] Xibotix latency: the deck says `5–7 s` to under `3 s`; the site and résumé say `3–5 s` to `1.5–3 s`. — *Confirmed Dec 14: bio uses `3–5 seconds to 1.5–3 seconds` (matching résumé PDF and `xibotix.md`).*
- [ ] Xibotix dates: the deck says `Nov–Dec 2025`; the site says `Nov 2025 – Jan 2026`.
- [ ] Project dates: the deck says EgoAnnotate `Jun 2026` and CompanyBrain `Jul 2026`; the site says `Sep 2026` and `Aug – Sep 2026`.
- [x] Plant Disease weighted F1: use `50.1%` from the résumé; the repo README says `47%`.
- [ ] AI Waiter credit: the project page already says `"Team Biscuit, VIT Vellore"`. Keep it, or name your teammates instead?
- [ ] The Drive link on `"AI Intern"` in your résumé: what it is, and whether it should be public.
- [ ] `GX010057` on Hugging Face: about `0.8 GB` of its video and annotations are public but not part of the v1 release. Remove it, or add it to the release?
- [ ] More projects: any repos to hide besides `Etch-A-Sketch`?
- [ ] EgoAnnotate site: keep or remove the field-of-view note (about `100°`) and the `29.97 fps` detail, both left in after the setup table went?

### For you, outside the site

- [ ] Update the résumé PDF. It still says `52,474` hand records, `132` caption windows and `4.3 GB`; the web résumé uses the v1 numbers (and the PDF has no Deepfake entry).
- [ ] Add the test run behind the `94.43%` to the Deepfake-Detection notebook on GitHub. The notebook shows the `88.9%` validation result, but only the README states the test figure.
- [ ] Check where you say `"about 30 minutes"` (résumé, deck, dataset page). The released clips add up to about 17 minutes.
- [ ] Your personal email shows in the public repo's commit history. GitHub's "Keep my email address private" setting gives you a no-reply address for future commits.

### Clean-ups I can do when you say

- [ ] Remove two unused Python packages, `fastembed` and `scikit-learn`, from `tools/pyproject.toml`. They are left over from the skill map.
- [ ] Rename the project folder to drop its trailing space, which breaks some tools.
- [ ] Upgrade Node and Astro to clear a moderate Astro security advisory. It is low risk for a static site.

---

## Profile & context

- **Background:** B.Tech CSE student at VIT Vellore (2023–2027), CGPA `8.71`. Works on LLMs, RAG, computer vision (MediaPipe hand tracking, VLM captioning), and edge inference (`llama.cpp`). Writes Python mostly, plus TypeScript (used Bun for CompanyBrain).
- **Handles:** GitHub & Hugging Face handle `TaherPanbiharwala`.
- **Style preferences:** Prefers shipping fast without gold-plating and asks for explanations of unfamiliar concepts before committing to them.

---

## How this doc stays current

- Keep `DECISIONS.md` updated in the same session whenever a change or decision is made (and mirror updates to the Claude Doc `4746cbfe-7723-4418-a7d5-e8040c1649b0` when using Claude Docs):
  - Add a new row at the top of the **Change log**, and at the top of **Decisions** when a choice is made (marking any superseded decision `Replaced`).
  - Check off or add **Open items** and update the summary counts.
  - Update **Current state** and the **Change log** live-status line after every deploy.
