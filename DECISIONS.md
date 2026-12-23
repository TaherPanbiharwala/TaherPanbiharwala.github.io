# Portfolio site: decisions and changes

**Date:** 2026-12-23 · **Owner:** Taher Panbiharwala  
**Kept in sync with:**
- Claude Doc: `Portfolio site: decisions and changes` (https://claude.ai/artifact/9oVMZvRgGz7uXUWuXnAAXh)
- Claude Project Memory: `~/.claude/projects/-Users-taherpanbiharwala-Desktop-Portofolio-/memory/`

---

## Current state

The portfolio includes dedicated walkthroughs for EgoAnnotate, CompanyBrain, Plant Disease, Manoo (Xibotix), AI Waiter and Deepfake Detection. The CompanyBrain revisions were merged into `main` as `ea620e1` and deployed successfully by [GitHub Actions run 50959279252](https://github.com/TaherPanbiharwala/TaherPanbiharwala.github.io/actions/runs/50959279252). The live page is [CompanyBrain](https://taherpanbiharwala.github.io/projects/companybrain).

GitHub Actions deploys the site when changes are pushed to `main`. This document records the latest deployed website state. Manoo, AI Waiter and Deepfake Detection were merged into `main` on Dec 21 and are live; the worktrees used to build them were removed the same day. This file mirrors the Claude Doc; both are updated together.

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
| No code, JSON or raw data tables on any page. Use short plain readouts, and link to GitHub or Hugging Face for raw files (a BibTeX copy button is fine without showing the code). Exception: the AI Waiter page may use tables (still no code or JSON), set Dec 21 | Dec 12 | "No one will read the code here" — visitors skim. On Dec 21 you said "here we can have tables" for the AI Waiter page |
| Plain, concrete wording: facts in the first person, with no slogans, taglines or typing animations | Dec 13 | Lines like "holds up outside the notebook" say nothing |
| Never show the dataset's total minutes (16.8) anywhere on the site (keep `stats.totals.minutes` in data, never render it) | Dec 12 | You describe it elsewhere as about 30 minutes, and the small figure undersells it |
| No updates section or updates page (`/updates`, home section, nav link, data collection all removed) | Dec 13 | You asked for it to be removed everywhere |
| Same colours and fonts, no decoration | Dec 13 | Chosen when the home page was simplified |

**Explicitly deferred (do not build unless asked):**
- Hand-tracking hero with webcam MediaPipe
- "Ask Taher" AI assistant (you said no)
- Command palette (`⌘K`) / terminal
- Blog

(Plant Disease and AI Waiter, once on this list, got microsites on Dec 21 at your request.)

**Tooling & workflow gotchas:**
- **Trailing space in folder name:** The project folder ends with a space (`~/Desktop/Portofolio `). Lighthouse's `--chrome-flags` splits on spaces, so an absolute `--user-data-dir=$PWD/...` broke and wrote a stray profile to `~/Desktop/Portofolio` (moved into `.tooling/cache/stray-chrome-profile`). Always use a relative path (`--user-data-dir=.tooling/cache/lh-profile`) from inside the project folder, and never `cd` to the path without the trailing space.
- **Dev server cache after editing `src/data/skills.ts`:** Restart the Astro dev server after adding or editing skill IDs, or it keeps the old skill enum and silently drops projects using new skill IDs.
- **No worktrees:** the `xibotix`, `ai-waiter`, `deepfake` and Codex `codex/company-brain` worktrees were removed on Dec 21 after their work was merged into `main`. Their branches were deleted too, locally and on GitHub, so `main` is the only branch. Work happens in the main folder.
- **Don't run `npm run format`:** with the current Prettier plugin it moves punctuation after a link onto its own line, which shows as a stray space on the page (for example "gbrain , an MIT-licensed" on CompanyBrain).
- **Trip photos provenance:** Originals live in `.tooling/downloads/trip-photos/` (from `~/Downloads/WhatsApp Image 2026-12-13 at 12.0x`); the uncropped profile photo original is in `.tooling/downloads/photo/original.jpg`.

---

## Where things live

The site has 13 content pages plus a redirect from `/experience`: home, Projects, Résumé, six project sites (EgoAnnotate, CompanyBrain, Plant Disease, Manoo, AI Waiter, Deepfake Detection), one standard project page (CrazyWorld VR), two summer-school pages, and a 404 page.

| To change | Edit |
| --- | --- |
| Name, the line under it, bio paragraphs, research interests, internship line, contact links, education | `src/data/profile.ts` |
| Your photo | `src/assets/profile/photo.jpg` (the uncropped original is in `.tooling/downloads/photo/`) |
| About page | `src/pages/index.astro` and `src/components/home/Intro.astro` |
| Education and experience on About | `src/components/home/Background.astro`; official logo assets and sources in `public/logos/` |
| The main projects: title, summary, results, links, dates | `src/content/projects/`: `egoannotate.md`, `companybrain.md`, `plant-disease.md`, `xibotix.md` (Manoo), `ai-waiter.md`, `deepfake-detection.md`, `crazyworld-vr.md` |
| Projects page | `src/pages/projects/index.astro` |
| "More projects" list (9 shown, `Etch-A-Sketch` hidden) | `src/content/archive.json` (`npm run sync:github` adds new public repos there as hidden) |
| Xibotix internship | `src/content/experience/xibotix.md` |
| Summer-school pages: your write-up, dates and photo captions | `src/content/summer-schools/nus.md` and `src/content/summer-schools/utc.md` (write-up goes below the closing `---` line) |
| Summer-school photos | `src/assets/summer-schools/nus/` and `src/assets/summer-schools/utc/` (JPG, PNG, or WebP; rendered in file-name order) |
| Résumé page and PDF | `src/pages/resume.astro`, `public/resume/Taher_Panbiharwala_Resume.pdf` and its image `public/resume/resume-preview.jpg`. When you replace the PDF, replace the image too |
| EgoAnnotate project site | `src/pages/projects/egoannotate.astro` and `src/components/egoannotate/`. Its clips and numbers come from `npm run data:ego` (`tools/prepare_egoannotate.py`); eval numbers live in `src/data/egoannotate/eval.ts` |
| CompanyBrain project site | `src/pages/projects/companybrain.astro` (composes the chapters), chapters in `src/components/companybrain/`, numbers and recorded answers in `src/data/companybrain/` (transcribed from the CompanyBrain repo at `4806c07`), scripts in `src/scripts/cb/`; project metadata, pipeline diagram and `microsite` tier in `src/content/projects/companybrain.md` |
| Plant Disease project site | `src/pages/projects/plant-disease.astro` (composes the chapters), chapters in `src/components/plant-disease/`, numbers in `src/data/plant-disease/results.ts` (transcribed from the repo at `48f0892`), photos and their licences in `src/assets/plant-disease/` (`SOURCES.md`); project metadata in `src/content/projects/plant-disease.md` |
| Manoo (Xibotix) project site | `src/pages/projects/xibotix.astro` (composes the chapters), chapters in `src/components/xibotix/`, hand-written facts in `src/data/xibotix/manoo.ts` (from the xibotix repo at `089e9af`), and `retrieval.json`, `stats.json` and `mouth.json` beside it from `npm run data:xibotix` (`tools/prepare_xibotix.py`); the voice clip is `public/xibotix/manoo-voice.mp3`; the lip-sync script is `src/scripts/xb/lip-sync.ts`; project metadata in `src/content/projects/xibotix.md` |
| AI Waiter project site | `src/pages/projects/ai-waiter.astro` (composes the chapters), chapters in `src/components/ai-waiter/`, facts in `src/data/ai-waiter/` (`facts.ts`, `orders.ts`, `routes.ts`, `dialogue.ts`; transcribed from the Waiter-chatbot repo at `d299be0` and the project's Drive evaluation sheet), the hero replay script in `src/scripts/aw/`, tables via `src/components/kit/DataTable.astro`; project metadata, pipeline diagram and `microsite` tier in `src/content/projects/ai-waiter.md` |
| Deepfake Detection project site | `src/pages/projects/deepfake-detection.astro` (composes the chapters), chapters in `src/components/deepfake/`, every number in `src/data/deepfake/facts.ts` (transcribed from the Deepfake-Detection repo's notebook at `a9942d8`), the slider and replay scripts in `src/scripts/df/`; the drawn face is `FaceSymbol.astro`; project metadata, pipeline diagram and `microsite` tier in `src/content/projects/deepfake-detection.md` |
| The one remaining standard project page (CrazyWorld VR) | One shared template, `src/pages/projects/[slug].astro`, filled from the project's `.md` file |
| Skills list (project pages) | `src/data/skills.ts` |
| Navigation and footer | `src/components/site/Nav.astro` and `src/components/site/Footer.astro` |
| Colours and fonts | `src/styles/global.css` |
| Link-preview image | `tools/og/og.html`, rendered to `public/og.png` |
| Google verification tag | `src/layouts/BaseLayout.astro`. Keep it there: Google checks it again, and removing it un-verifies the site |

---

## Recent project-page changes

### Recent Plant Disease and Manoo edits

- Plant Disease: simplified the hero, pipeline, dataset, baseline and training presentation; combined model and training into one chapter; removed selected comparison diagrams, result captions and excess spacing. The test and validation figures remain separately labelled.
- Manoo: clarified that Manoo is the humanoid and the project is its offline voice assistant; removed the hero illustration and metrics, the brief, selected knowledge-base examples and cards, and the future-work cards. Reworded the device descriptions and retained code and credits.
- These changes were checked with Astro and a production build before committing. Verify the latest GitHub Actions run for deployment status.
- Later on Dec 22 (`3d3cbb0`), Manoo: removed the retrieval explorer and its worked example; moved the model chapter ahead of the rules, now "Guidelines for safe responses"; removed the note that the rules are not tested guarantees, the greeting and pronunciation details and part of the timing note; widened the text and tightened the chapter spacing.

### AI Waiter (built Dec 21, live)

- Rebuilt as a guided-story microsite: a hero that replays an order conversation and ends in a kitchen ticket, a clickable pipeline, and eight chapters (why, data, model, agents, guards, orders, evaluate, next).
- Sources: the Waiter-chatbot repo at `d299be0` (code, `menu.json`, `orders.json`, README), the project's public Google Drive folder (dataset, fine-tuned model folders, the evaluation sheet `predictions_fast_with_all_metrics`), your résumé, and the Team Biscuit deck as context for the goal. The deck isn't linked because it lists your teammates' names and student IDs.
- Tables, which you allowed for this page: the proposal vs what was built, the scenario families, the ten intents, worked dish-matching examples, the latest eight orders, and every reported score next to what it compared.
- Real data: all 30 logged orders (each line checked against the menu's prices), a real test conversation with its structured record, a route tracer worked through by hand from the router code, and matching examples produced by running the repo's own matching functions on the real menu (including a tie and a wrong swap).
- The evaluation chapter keeps the reported scores with a note: in all 199 rows of the evaluation sheet, the scored output is the prompt followed by the reference conversation word for word.
- Voice is described as planned, not built. Teammates are unnamed; the page credits the whole build to you.
- Astro check and the production build pass; desktop (1280) and mobile (375) layouts, every pipeline link, all six tracer tabs, the hero replay (and its reduced-motion fallback), `/projects` and `/resume` were checked in the browser.
- Edited and pushed Dec 22; where this differs from the points above, this is what the page shows now:
  - Six chapters: why, data, model, agents, guards, evaluate. The orders and What's next chapters are gone.
  - The hero is text only, with a new tagline; the order replay, the "Solo build · Team Biscuit" line and the footnote on the scores are gone.
  - The route tracer, dish-matching examples, proposal-vs-built table and sample conversation are gone. The tables left are the scenarios, the ten intents and the reported scores.
  - The evaluation chapter keeps the reported scores and the table that says what each one compared.
  - The four-step data diagram opens the data chapter, now called "Synthetic data generation".

### Deepfake Detection (built Dec 21, live)

- Rebuilt as a guided-story microsite: a hero with a drawn face and tabs that show how much of it each of the network's four blocks sees, a clickable pipeline, and six chapters (why, data, model, training, results, next).
- Sources: the Deepfake-Detection repo at `a9942d8` (the notebook with its full training log, the README and the image folders), your deck, your older résumé, the Kaggle dataset page, and the MesoNet and OpenForensics papers.
- Corrected against the notebook: 94.43% is the training accuracy of the last epoch, not a test score; no separate test was run; validation accuracy is 89.0% (1,958 of 2,200 faces; the README cuts it to 88.9%). The claims about pre-trained weights, unfrozen layers, hyperparameter tuning and a Flask demo are gone.
- Real data: the 32-epoch log as a curve that draws itself, one dot per validation face with a slider through the epochs, which images were used and which never were (13,602), and how often people spotted the fakes in OpenForensics' own study (59.7%).
- No photos of real people: the face is a drawing, and the page says so. The deck isn't linked, because it has your teammates' names and photos.
- Astro check and the production build pass. Every number was compared with the notebook by script. Desktop (1280) and mobile (375) layouts, every pipeline link, the hero tabs, the slider, both buttons, reduced motion and the page without JavaScript were checked in the browser.
- Edited and pushed Dec 22; where this differs from the points above, this is what the page shows now:
  - Four chapters: why, model, results, code. The data chapter is gone, and with it the count of images that were never used.
  - Training and results are one short chapter with three figures (19,202 training images, 2,200 validation images, 89.0% validation accuracy). The accuracy chart, the dots, the 94.43% card, the test-score note and the What's next cards are gone.
  - The hero is text only, with a new tagline; the drawn face, its patch tabs and the metrics are gone.
  - The pipeline says "Data augmentation" and "Meso4 CNN"; its data and training steps link to the results chapter.

### EgoAnnotate

- Restructured the project as a guided story, with an overview pipeline near the top and sections covering data collection, preparation, hand annotation, caption generation, evaluation, and release.
- Simplified technical explanations and evaluation card captions; removed the dataset explorer, detailed merging demonstration, evaluation-tool screenshots, file listing, and other sections the owner no longer wanted.
- Added automatic muted playback for the hero and camera-rig examples, a caption-layer slider, linked Zainab Barwaniwala’s name to her LinkedIn, and updated the Hugging Face and GitHub release links and logos.
- The latest committed EgoAnnotate revision is `fca601c` (`Refine EgoAnnotate project story`). Verify the GitHub Actions workflow separately for the current deployment status.

### Manoo / Xibotix (built Dec 21, live)

- A new guided-story microsite at `/projects/xibotix`: a hero with a drawn robot face and a real question with its closest written answer, a clickable pipeline, and seven chapters (why, knowledge, retrieval, rules, model, voice, next).
- Sources: the xibotix repo at `089e9af` (code, prompts, the 405-pair knowledge base, the 83 chat examples and the voice clip), your résumé PDF, your Oct 25 interview-prep notes and your talk script.
- The retrieval explorer shows the real top 5 matches for 8 preset questions, re-computed with the robot's embedding model (all-MiniLM-L6-v2), with the closest written answer labelled as not generated, and the prompt rule that covers each question. One preset is flagged: two of its matches give 10–30 minute session lengths, against the prompt's rule.
- Numbers follow the repo: about 480 Q&A pairs (405 indexed + 83 chat examples, 477 different questions), Gemma 2B → Qwen 2.5 3B → Qwen 2.5 1.5B. The 3–5 s → 1.5–3 s chart is marked as your own timing, with the README's 1.5–4 s noted.
- A lip-sync demo plays the repo's 2.8 s voice clip while a drawn face, a 0–180 servo dial and a loudness strip follow the code's own loudness mapping (peak 55 of 180).
- Astro check and the production build pass; desktop and mobile (375) layouts, all pipeline links, the explorer (click and arrow keys) and the voice demo (including reduced motion) were checked in the browser.
- Changed since: the hero's drawn face and sample question, and the retrieval explorer, came off on Dec 22 (see Recent Plant Disease and Manoo edits), and the chapters now run why, knowledge, retrieval, model, rules, voice, code.
- Edited Dec 21, pushed Dec 22: What's next is now "Code and credits" (tab "07 code"), with the GitHub card and the credits only; the idea cards and the intro line are gone.
- Later on Dec 22 (`4f503c0`): chapters 01, 02 and 04 are titled "The goal", "Building the knowledge base" and "Inference", and the hero no longer mentions the Mac.

### Plant Disease (rebuilt Dec 21, live)

- Rebuilt as a guided-story microsite: a hero with four lab-vs-field photo pairs, a clickable pipeline, and seven chapters (why, data, baseline, model, training, results, next).
- Sources: the repo `mobilenetv2-plantdoc-adaptation` at `48f0892` (README and both notebooks' printed outputs), the résumé PDF, and the PlantDoc dataset on Hugging Face (to rebuild the 28 class names; per-class test counts match the notebook at all 28 positions). The CS 231N writeup was read as background and is not cited.
- Test results lead (48.31% accuracy, 47% weighted F1); 51.4% and 50.1% are shown as validation. +148% stays, with a note on the keyword-matching baseline: 25 of the 236 test photos could never count as correct, and 12 classes accept some wrong answers.
- Real data: a phase 1 / phase 2 toggle with exact trainable-parameter counts (32% → 79%), a 30-epoch accuracy chart from the notebook logs, training photos per class, and per-class test F1 with real names.
- Photos: PlantVillage (CC BY-SA 3.0) and PlantDoc (CC BY 4.0), credited on the page; candidates with stock marks, watermarks, text overlays or wrong labels were rejected.
- Astro check and the production build pass; desktop (1280) and mobile (375) layouts, every pipeline link, both toggles and the photo loading were checked in the browser.
- Edited Dec 21, pushed Dec 22; where this differs from the points above, this is what the page shows now:
  - Six chapters: why, data, baseline, fine-tuning, results, code. Training is a section inside "Fine-tuning MobileNetV2"; the phase toggle, the 30-epoch chart and the parameter counts are gone.
  - The six idea cards in What's next were removed, and the chapter, now the GitHub card and the credits, is called "Code and credits" (tab "06 code").
  - The data chapter's heading is now "From lab photos to field photos", with a new line under it; its note about labels that don't line up is gone.
  - The baseline chapter no longer has the keyword-matching note or the five matching examples; +148% stays in the hero.
  - The hero has a new tagline and a shorter description; the pipeline has four steps with short descriptions; the photo pairs no longer show F1 scores; the result cards no longer show explanations.

### CompanyBrain walkthrough (updated and deployed)

- Built as a guided project story with a hero, clickable pipeline and seven chapters: why, ingestion, search, permissions, cited answers, derived knowledge and evaluation. The “What’s next” chapter and navigation entry were removed.
- Hero: simplified the headline, removed the solo-project/date line and database security checks metric, and added median search time (3.6 s). The other headline figures cover retrieval and benchmark questions. The replayed answer came off on Dec 22, so the hero is text and figures only.
- Why: reframed the motivation around exploring a company brain after reading Y Combinator’s Requests for Startups. Removed the memory-model illustration, Sentra links and disclaimer, and the first-versus-second-version section.
- Ingestion: simplified the pipeline captions and copy while retaining 300-word passages, 50-word overlap, the embedding model and 1,536 dimensions, and the 30-day grace period. Removed the connector callout. The Google Drive connector was described as designed rather than built; do not infer the removed callout means it is implemented.
- Search: connected the four weighted methods to the existing pipeline with simplified explanations. Added a weighted reciprocal rank fusion formula and worked example; `k = 60` and the similar-looking top-eight ranking are explicitly illustrative, not recorded project results. The actual project value of `k` has not been verified for this example. Simplified the combined scoring explanation and removed the multi-hop cap claim.
- Permissions and answers: removed the joining explanation and the incorrect claim that the database snapshot was reviewed by hand; simplified the source-material and answer-warning explanations. Removed the ten-recorded-answers explorer from the page.
- Derived knowledge: simplified its introduction and removed the graph-search benchmark and disabled-schedule paragraphs.
- Evaluation: removed the MultiHop-RAG and tuning sections and renumbered the remaining sections. The LongMemEval-S results measure retrieval, not generated-answer accuracy. The ten-question section describes an automated answer check; the user removed the labels and note about the absence of human grading, so these results should not be described as human-graded or as a reliable accuracy estimate.
- Worktree (removed Dec 21): `~/.codex/worktrees/company-brain/portfolio` on `codex/company-brain`. Its work was committed as `a21bdef`, merged into `main` as `ea620e1`, and deployed successfully by the run linked above. Astro checks and production builds passed for the branch and the merged site.
- Source code and evaluation figures are under `src/components/companybrain/` and `src/data/companybrain/`; the repo data was transcribed from CompanyBrain commit `4806c07`.

---

## Decisions

There are 160 decisions: 123 are in force and 37 were later replaced. The standing rules under *Ground rules* are not repeated here. Newest first; recent project-page changes are recorded above.

| Date | Decision | Why | Status |
| --- | --- | --- | --- |
| Dec 23 | Add Google's verification tag to every page and push it to `main`, so you can add the site to Google Search Console | You asked how to come up first when someone searches your name, and sent the tag from Google. The tag has to stay, because Google checks it again | In force |
| Dec 22 | The first Manoo heading is "The goal", with a small g, pushed to `main` | Your instruction ("push it"), after I pointed out that the other headings capitalise only the first word | In force |
| Dec 22 | Commit your Manoo and NUS wording edits with these records and push them to `main`, which updates the live site | Your instruction ("Update everything and push everything to github and update the live website") | In force |
| Dec 22 | New Manoo headings: "The Goal", "Building the knowledge base" and "Inference". The hero reads "An offline voice assistant for a humanoid robot" and says "a small language model" without mentioning the Mac | Your edits | In force |
| Dec 22 | The NUS page opens with "During the June 2024 summer school at the National University of Singapore, I worked with a team on a deepfake detection project" | Your edits | In force |
| Dec 22 | Commit your latest site edits with these records and push them to `main`, which updates the live site | Your instruction ("go through it update decisions.md and push everything … on main branch and update my live website") | In force |
| Dec 22 | The résumé page shows the PDF itself: a preview image that opens it, with a Download button. The web version, its Print button and its separate contact links come off | Your edits; the page and the PDF now always say the same thing. Replaces the Dec 21 choice to leave the Nango claim off the web résumé | In force |
| Dec 22 | Cut the Deepfake Detection page to four chapters (why, model, results, code): training and results become one short chapter with three figures, and What's next becomes "Code and credits". The accuracy chart, the 2,200 dots, the 94.43% card, the test-score note and the idea cards come off | Your edits. 89.0% is still labelled validation accuracy. Replaces the five chapters set earlier on Dec 22 | In force |
| Dec 22 | New Deepfake Detection wording: a shorter hero and Projects summary ("a lightweight neural network"); the closing chapter says "a team project", without Team 8 or the line about the slides. The Why chapter still says a team of five | Your edits | In force |
| Dec 22 | The CompanyBrain hero is text only, with its four figures below and no replayed answer | Your edits; matches the other project heroes. Replaces the Dec 21 answer replay | In force |
| Dec 22 | Project order: Manoo 3rd and Plant Disease 4th. Manoo's line on Projects reads "Xibotix AI Intern" in bold, with a new summary | Your edits; puts the internship higher. Replaces the date order from Dec 21 | In force |
| Dec 22 | Tighter chapters with no minimum height on the EgoAnnotate, CompanyBrain, Plant Disease, AI Waiter and Deepfake Detection pages, close to the Manoo page | Your edits | In force |
| Dec 22 | Commit your Deepfake Detection edits with these records and push them to `main` | Your instruction ("commit everything, update decisions and push to github") | In force |
| Dec 22 | Cut the Deepfake Detection page to five chapters (why, model, training, results, next): the data chapter comes off, and the pipeline's two data steps link to training | Your edits. Replaced later the same day by four chapters | Replaced |
| Dec 22 | The Deepfake hero is text only: "Distinguishing real faces from deepfakes", with no drawn face, patch tabs or metrics; its label drops "Team 8, five people", and the Why chapter still says a team of five | Your edits | In force |
| Dec 22 | The Deepfake pipeline says "Data augmentation" and "Meso4 CNN" instead of "Zoom and flip" and "Meso-4" | Your edits | In force |
| Dec 22 | Commit your AI Waiter edits with these records and push them to `main` | Your instruction ("commit everything, update decisions and push to github") | In force |
| Dec 22 | Cut the AI Waiter page to six chapters (why, data, model, agents, guards, evaluate): the orders and What's next chapters come off | Your edits | In force |
| Dec 22 | The AI Waiter hero is text only: "A restaurant assistant that takes orders through conversation", with no order replay; its label reads "Samsung PRISM hackathon", without "Solo build" or "Team Biscuit". Teammates stay unnamed, and the project row still says "Solo build" | Your edits | In force |
| Dec 22 | The AI Waiter hero shows BLEU-4 84.45 and slot F1 1.00 marked "as reported", without the asterisks or footnote; the evaluation chapter keeps the score table, whose last column says what each score compared, without the longer explanation | Your edits | In force |
| Dec 22 | Take the route tracer, the dish-matching examples, the proposal-vs-built table and the sample conversation off the AI Waiter page | Your edits | In force |
| Dec 22 | Plainer AI Waiter headings: "Synthetic data generation", "Fine-tuning the model" and "Rules for ordering" | Your edits | In force |
| Dec 22 | On the AI Waiter page, the four-step data diagram (scenario spec to structured record) opens the data chapter, right under its heading, instead of closing it | Your request | In force |
| Dec 22 | Commit your latest Manoo edits with these records, then push them to `main` | Your instructions ("go through it update the decisions … and then commit everything"; "Push it") | In force |
| Dec 22 | Take the retrieval explorer, with its 8 preset questions, and the worked example off the Manoo page; the retrieval chapter explains the search in text and four steps | Your edits | In force |
| Dec 22 | The Manoo hero is text only: "An offline voice assistant for Manoo, a humanoid robot", with no drawn face, sample question or metrics; the drawn face stays in the voice demo | Your edits; makes clear that Manoo is the robot and the project is its voice assistant. Since later on Dec 22 the line reads "for a humanoid robot" | In force |
| Dec 22 | On the Manoo page, the model chapter (04) comes before the rules (05), which are now titled "Guidelines for safe responses"; the note that the rules are instructions, not tested guarantees, comes off | Your edits | In force |
| Dec 22 | Shorten the other Manoo chapters: no brief, knowledge cards or chat example, no greeting, pronunciation or emotion-label details, and a shorter note under the timing chart, which still says it is your own timing; wider text and tighter spacing | Your edits | In force |
| Dec 22 | Take the lab-vs-field comparison table off the Plant Disease Why chapter and enlarge the "Test set" heading in Results | Your edits | In force |
| Dec 22 | Commit all local changes, update these records and push to `main`, which deploys the site | Your instruction ("commit everything i have changes update decisions and push to github") | In force |
| Dec 21 | Cut the Plant Disease page to six chapters: training moves inside the model chapter, now "Fine-tuning MobileNetV2" (tab "04 fine-tuning"), and results and code become 05 and 06; the phase toggle, the 30-epoch chart and the parameter counts come off | Your edits | In force |
| Dec 21 | +148% stays as a Plant Disease headline metric, without the note on keyword matching or the five matching examples | Your edits | In force |
| Dec 21 | Shorten the Plant Disease hero, photo pairs, pipeline, Why, data and results text | Your edits | In force |
| Dec 21 | Turn the Manoo page's What's next chapter into "Code and credits" (tab "07 code"), without the idea cards or intro line; its anchor stays `#next` | Your edits; matches the Plant Disease page | In force |
| Dec 21 | Change the Plant Disease data chapter's heading from "Two datasets" to "From lab photos to field photos", with a new line under it; the tab stays "02 data" | Your choice from five options; it says what each dataset was used for and follows on from "Why field photos?" | In force |
| Dec 21 | Rename the Plant Disease page's What's next chapter to "Code and credits", drop its intro line, and change its tab to "07 code" | Your choice ("Rename it"); with the cards gone, nothing in the chapter said what comes next | In force |
| Dec 21 | Remove the six idea cards from the Plant Disease page's What's next chapter; keep its heading, the GitHub card and the credits | Your request | In force |
| Dec 21 | Delete the merged branches `xibotix`, `ai-waiter`, `deepfake` and `codex/company-brain`, locally and on GitHub | Your instruction ("delete the merged branches too"); all four were fully merged into `main` | In force |
| Dec 21 | Keep `DECISIONS.md` and the Claude Doc in sync after all; the CompanyBrain revision records are copied into the doc and the closing note goes back to the sync wording | Your choice ("Keep both in sync"), after a Codex session had called the doc a historical copy | In force |
| Dec 21 | Delete the `xibotix`, `ai-waiter`, `deepfake` and Codex worktrees now that everything is in `main`; stop the dev servers and the Playwright process running from them; keep the branches | Your instruction ("delete the worktrees now after pushing everything to main"; "Stop them and delete"; Codex: "Delete it too") | In force |
| Dec 21 | Push the `xibotix` branch to GitHub, merge `xibotix`, `ai-waiter` and `deepfake` into `main`, and push `main`, which deploys all three pages | Your instructions ("push everything on github and merge to main"; "All three") | In force |
| Dec 21 | Commit the Manoo work, with these records, on the `xibotix` branch; don't merge it into `main` or push until you say | Your instruction ("yes commit"). Replaced the same day when you said to merge all three into `main` | Replaced |
| Dec 21 | Build a Manoo (Xibotix) microsite at `/projects/xibotix`, 4th on Projects by date; the Xibotix row on About and "Manoo" in the bio link to it; the web résumé stays matching the PDF | Your request and placement choice. Moved to 3rd on Dec 22 | In force |
| Dec 21 | Work on the `xibotix` branch in the worktree `~/Desktop/xibotix`; nothing is committed until you say | Your instruction. Replaced the same day when you said to commit | Replaced |
| Dec 21 | The Manoo page shows real retrieval only: the top 5 matches for 8 preset questions, re-computed with the robot's embedding model, and the closest written answer, labelled as not generated | Your choice; the repo has no recorded answers or timing logs. Replaced on Dec 22 when you removed the explorer | Replaced |
| Dec 21 | The Manoo page uses the repo's counts and models (about 480 Q&A pairs; Gemma 2B, Qwen 2.5 3B, Qwen 2.5 1.5B); "3–5 s → 1.5–3 s" stays, marked as your own timing; the web résumé keeps the PDF's bullets | Your choice; the PDF says "500+ conversations" and "LLaMA variants", which the repo doesn't show | In force |
| Dec 21 | The page credits you with the whole system, including the voice loop and the face streaming | Your answer | In force |
| Dec 21 | You'll provide photos or video of Manoo, and anyone visible may appear; until then the hero uses a drawn robot face | Your choice. Replaced on Dec 22 by the text-only hero; adding photos is still an open item | Replaced |
| Dec 21 | The repo's 2.8 s `sample.wav` (Manoo's Piper voice) drives a lip-sync demo using the code's own loudness-to-0–180 mapping; credited under CC BY-NC-SA 4.0, the RyanSpeech dataset's licence | Your answer; the voice's model card gives that licence | In force |
| Dec 21 | "Zaaybawtix" and the Devanagari names are explained as pronunciation fixes, without naming the founders | Your answer | In force |
| Dec 21 | No founder names or grant amounts on the Manoo page; the data script fails if a preset's matches contain them | Default; tell me to change it | In force |
| Dec 21 | Title "Manoo", kicker "Offline voice assistant for a humanoid robot", context "AI internship at Xibotix", dates `Nov 2025 – Jan 2026`, amber accent | Default; tell me to change it | In force |
| Dec 21 | The session-length preset shows a note that two of its matches give 10–30 minute sessions, which the prompt's rule forbids | The knowledge base contradicts the rule there; the page says so instead of hiding it | In force |
| Dec 21 | Project order: Manoo 4th; AI Waiter, Deepfake Detection and CrazyWorld VR move to 5, 6 and 7 | Date order. Replaced on Dec 22: Manoo is 3rd | Replaced |
| Dec 21 | `fastembed` in `tools/` is used again, by `npm run data:xibotix` | It already held the robot's embedding model offline in `.tooling/models` | In force |
| Dec 21 | Push branch `ai-waiter` to GitHub; still don't merge it into `main` | Your instructions (“Dont merge it”, then “push the ai-waiter branch to GitHub”). Only pushes to `main` deploy. Replaced the same day when you said to merge all three into `main` | Replaced |
| Dec 21 | Commit the AI Waiter work, with these records, on branch `ai-waiter`; don't merge it into `main` or push until you say | Your instruction (“Commit the working tree changes”). Replaced the same day when you said to merge all three into `main` | Replaced |
| Dec 21 | Build an AI Waiter microsite like the other three, on branch `ai-waiter` in the worktree `~/Desktop/ai-waiter`: order-replay hero, clickable pipeline, eight chapters | Your request; it was on the deferred list | In force |
| Dec 21 | Tables are allowed on the AI Waiter page; code and JSON still aren't | Your instruction ("here we can have tables") | In force |
| Dec 21 | The fine-tuning scores (BLEU-4 84.45, slot F1 1.00, chrF, ROUGE, BERTScore, exact match) stay on the AI Waiter page with a note: in all 199 rows of the evaluation sheet, the scored output is the prompt followed by the reference conversation word for word | Your choice ("keep them, with a note"). The sheet shows it in every row, including 42 rows where a repeated prompt has different references. Replaced on Dec 22 when you shortened the note; the score table still explains each one | Replaced |
| Dec 21 | The web résumé and the AI Waiter project row keep the PDF's numbers (17,000 dialogues · 84.45 BLEU-4); the note lives on the project page | Follows your choice to keep the scores | In force |
| Dec 21 | Voice is described as planned, not built; the thumbnail drawing's "asr" label becomes "chat" | Your choice; the repo has no Vosk or Piper code, only a one-line text-to-speech test | In force |
| Dec 21 | Teammates stay unnamed ("Team Biscuit, a team of three"), and the page credits the whole build to you ("Solo build") | Your answer: you built the whole project and your teammates contributed nothing to it. Replaced on Dec 22 when you took the credit line off the page's hero; teammates stay unnamed | Replaced |
| Dec 21 | The AI Waiter "Demo video" link becomes "Model & data" (same Drive folder) | The folder's video folder is empty; it holds the dataset, the fine-tuned model and the evaluation sheet | In force |
| Dec 21 | The AI Waiter page names the model Gemma-2-2B-IT; the web résumé keeps the PDF's "Gemma-2B-IT" | The Drive folder and the code both say Gemma 2 2B IT | In force |
| Dec 21 | The AI Waiter hero replays a conversation re-created from the app's reply templates, ending in the last order the app logged (₹940, Nov 5, 2025), and says so | No recorded transcripts exist; `orders.json` holds the real orders. Replaced on Dec 22 by the text-only hero | Replaced |
| Dec 21 | The route tracer and the dish-matching examples are worked through from the code (the matching examples by running the repo's own functions on the real menu) and labelled that way | Shows real behaviour, including a tie and a wrong swap, without a running app. Replaced on Dec 22 when you removed both | Replaced |
| Dec 21 | AI Waiter facts are pinned to the repo at `d299be0` and the Drive evaluation sheet (199 rows) | Same approach as the CompanyBrain and Plant Disease pages | In force |
| Dec 21 | Push branch `deepfake` to GitHub; it isn't merged into `main` | Your instruction ("push the deepfake branch to GitHub"). Only pushes to `main` deploy. Replaced the same day when you said to merge all three into `main` | Replaced |
| Dec 21 | Commit the Deepfake Detection work, with these records, on branch `deepfake`; don't merge it into `main` or push until you say | Your instruction ("Commit the working tree changes"). Replaced the same day when you said to merge all three into `main` | Replaced |
| Dec 21 | Build a Deepfake Detection microsite like the others, on branch `deepfake` in the worktree `~/Desktop/deepfake`: drawn-face hero, clickable pipeline, six chapters | Your request | In force |
| Dec 21 | The Deepfake page leads with 89.0% validation accuracy (1,958 of 2,200 faces). 94.43% appears once, as the training accuracy of the last epoch, with a line saying it was first reported as test accuracy. The Projects row and the NUS page follow | Your choice. The notebook's log shows what 94.43% is, and no test was run. Replaces the Dec 14 choice to show 94.43% test accuracy. Since Dec 22 the page shows only the 89.0% | In force |
| Dec 21 | The Deepfake page says only how the network was trained (32 epochs on 19,202 faces) and doesn't mention pre-trained weights, fine-tuning or unfrozen layers | Your choice; the repo doesn't support those claims | In force |
| Dec 21 | The training isn't run again for a test score: the page uses the 2024 log only and says no separate test was run | Your choice. Since Dec 22 the page no longer has the note about the missing test run | In force |
| Dec 21 | The Deepfake page is credited to Team 8, five people, and says "I" for the data, the model and the training; one line says your teammates made the slides | Your answer: you did everything except the slides. Replaces the Dec 14 choice to write "we". Since Dec 22 the page says "my team of five" and "a team project", without the slides line | In force |
| Dec 21 | The Deepfake page doesn't mention a web demo, and Flask leaves the project's skills | Your choice; the repo has no Flask code | In force |
| Dec 21 | The Deepfake hero is a drawn face with the patch each block sees (4, 14, 34 and 90 pixels); the 2,200 dots and the curve that draws itself sit in the results and training chapters | Your choice. Replaced on Dec 22 by the text-only hero; the dots and the curve came off later that day | Replaced |
| Dec 21 | The Deepfake row on Projects still opens the NUS summer-school page first | Your choice, keeping the Dec 14 navigation | In force |
| Dec 21 | The Deepfake project and the NUS summer school are dated June 2024 everywhere | Your choice; your certificate says 8–29 June and the training run is dated 25 June. Replaces `Jun – Jul 2024` | In force |
| Dec 21 | Kite's MesoNet tutorial is named in the Deepfake page's closing credits, next to the MesoNet paper, the Kaggle dataset and OpenForensics | Your choice; the network's Keras definition follows the tutorial | In force |
| Dec 21 | Deepfake facts are pinned to the repo at `a9942d8`. Patch sizes and parameter counts are computed from the layers, and the build stops if the total isn't the paper's 27,977 | Same approach as the other project sites | In force |
| Dec 21 | No photos of real faces on the Deepfake page, and the deck isn't linked | Default; the dataset shows real people, and the deck has your teammates' names and photos | In force |
| Dec 21 | The shared line chart gets two optional settings, a scale that doesn't start at 0 and a replay, both off by default | The Plant Disease chart stays the same: every computed style matches the live site | In force |
| Dec 21 | Push the three Dec 21 commits to `main`, which deploys the site | Your instruction ("push it") | In force |
| Dec 21 | Commit the Dec 21 work locally in three commits (CompanyBrain rebuild, Plant Disease rebuild, records); don't push or deploy until you say | Your instruction ("commit everything locally"). Replaced the same day when you said to push | Replaced |
| Dec 21 | Rebuild the Plant Disease page as a guided-story microsite: lab-vs-field photo hero, clickable pipeline, seven chapters | Your request | In force |
| Dec 21 | The CS 231N writeup the project reproduces is not cited; the page never claims the approach is original and uses none of the paper's text, figures or numbers | Your choice | In force |
| Dec 21 | Plant Disease page and project row lead with test results (48.31% accuracy, 47% weighted F1); 51.4% and 50.1% are labelled validation | Your choice; the notebook shows 50.1% is the validation score at epoch 20. Replaces the Dec 14 choice to show 50.1% | In force |
| Dec 21 | +148% stays as a Plant Disease headline metric, with a note explaining the keyword-matching baseline | Your choice. Replaced the same day when you removed the note | Replaced |
| Dec 21 | Real dataset photos on the Plant Disease page: four lab/field pairs (squash powdery mildew, apple scab, potato late blight, tomato early blight), credited under their licences; no stock-agency, watermarked, text-overlaid or mislabelled photos, so corn rust was dropped | Your choice; every candidate was viewed before use | In force |
| Dec 21 | PlantVillage photos come from the dataset author's GitHub repo (spMohanty/PlantVillage-Dataset), not the Hugging Face copy | The Hugging Face repo only offers a 2.2 GB zip; same dataset and author | In force |
| Dec 21 | Plant Disease class names come from rebuilding the notebook's sorted label list from PlantDoc on Hugging Face | The notebook prints classes by number only; the rebuilt list's test counts match the notebook at all 28 positions | In force |
| Dec 21 | The web résumé's Plant Disease bullets stay as on the PDF (including 50.1% weighted F1) | Your test-first choice covered the page and project row; fixing the PDF is your open item | In force |
| Dec 21 | The Plant Disease page doesn't link to the Weights & Biases project | It is private: logged-out visitors see "page not found" | In force |
| Dec 21 | A reusable build-time line chart (src/components/kit/LineChart.astro) shows the training curves | Real per-epoch data from the notebook, drawn without client scripts | In force |
| Dec 21 | Keep the Dec 21 record updates and the CompanyBrain and Plant Disease rebuilds uncommitted until you say to commit | Your instruction ("Leave it local"; "I will tell you when to commit"). Replaced the same day when you asked to commit locally | Replaced |
| Dec 21 | The CompanyBrain hero replays recorded q3 (Finch's discount request), not q4 | q4 is one of the two imprecise answers; q3 is cited correctly from both the deal notes and the call notes. Replaced on Dec 22 by the text-only hero | Replaced |
| Dec 21 | The re-created answer screen doesn't expand cited passages on click | For two-passage documents the recorded report doesn't say which passage was cited | In force |
| Dec 21 | The answer explorer shows each answer's own retrieval list from the recorded run, with a note that it used the earlier two-method search | Keeps every citation number lined up with its source | In force |
| Dec 21 | The replay's search line says "searching · 8 passages retrieved", not "searching four ways" | The recorded answers came from the earlier two-method search. The replay came off on Dec 22 | Replaced |
| Dec 21 | The permissions toggle is framed as "if the deal notes were private"; the ingest example and the recorded answers show the deal notes as shared with the workspace | The page showed the same document as both shared and private; the toggle is hypothetical | In force |
| Dec 21 | MultiHop-RAG figures come from the final sweep run's 1,579 tuning questions, not the Aug 24 full run | The final run is clean (no degraded rows, committed code) and is the same run as the tuning story | In force |
| Dec 21 | The CompanyBrain pipeline puts the store directly above search and Row-Level Security under search, and drops the Nango node | The first layout made search → answer look like a two-way arrow | In force |
| Dec 21 | Fact copy says a fact records when it was recorded, and that a near-duplicate is pointed at the earlier fact, not merged | Matches the repo: `valid_from` defaults to extraction time; duplicates are linked through `consolidated_into` | In force |
| Dec 21 | "What I added" lists date and author filters and the fail-closed spending ledger, not provenance columns or job locks | gbrain already had the provenance columns and the row-based job lock (repo roadmap and D111) | In force |
| Dec 21 | The evaluation chapter describes the question classifier without naming gbrain | gbrain is credited only in the closing section | In force |
| Dec 21 | Shared story components (`Chapter`, `Steps`, `ScoreCards`) stay in `src/components/egoannotate/`, and the CompanyBrain page imports them | Avoids touching the EgoAnnotate page | In force |
| Dec 21 | The permissions toggle uses radio inputs and the answer explorer lists all ten answers without JavaScript; with scripts the explorer becomes keyboard tabs | Works without JavaScript, like the EgoAnnotate caption tabs | In force |
| Dec 21 | The hero replay plays once when it comes into view, then offers Replay; it stays still with reduced motion | No looping distraction; respects the reduced-motion setting | In force |
| Dec 21 | Rebuild the CompanyBrain page as a guided story like EgoAnnotate: replayed recorded answer in the hero, clickable pipeline, eight chapters | Your request | In force |
| Dec 21 | The Google Drive connector through Nango is described as designed, not built | The public repo has no Nango code, dependency or keys; the Sep 5 session only designed it | In force |
| Dec 21 | Ashwin Gopinath's company-brain posts frame the page only in the Why and What's next chapters, paraphrased and linked, with a line saying the project is not affiliated with Sentra | Your choice (framing only) | In force |
| Dec 21 | The private Python first version (now the Brain2 repo) gets a short "how it started" in the Why chapter, with no link | Your choice | In force |
| Dec 21 | CompanyBrain visuals use real recorded answers from the repo's evaluation run, in a re-creation of the app's answer screen; anything written for the page is labelled illustrative | Your choice | In force |
| Dec 21 | The CompanyBrain evaluation shows LongMemEval-S, MultiHop-RAG (including the failed pre-registered tuning test) and the 10-question hand check, with caveats | Your choice | In force |
| Dec 21 | CompanyBrain dates are `Jul – Sep 2026` on the page and project row; the web résumé keeps the PDF's `Aug 2026 – Sept 2026` | Your choice; matches the repo history (local work from Jul 23, last push Sep 24) | In force |
| Dec 21 | gbrain (Garry Tan, MIT) is credited only in the closing section of the CompanyBrain page, with a list of what you added | Your choice | In force |
| Dec 21 | The web résumé's CompanyBrain bullet drops "integrated Nango for permission-preserving Google Drive sync", so it differs from the PDF until you fix the PDF | Your choice; the claim isn't supported by the public repo. Replaced on Dec 22: the résumé page shows the PDF, which still has the claim | Replaced |
| Dec 21 | Keep `DECISIONS.md` and the Claude Doc in sync: both are updated in the same session as each change or decision | Your choice, after the Claude Doc had stopped at Dec 14 | In force |
| Dec 14 | Use robot perception in place of robot learning across the site | Your wording preference | In force |
| Dec 14 | The project listing, web résumé and EgoAnnotate hero use the PDF's numbers: `52,474` hand records, `132` caption windows, `4.3 GB`. The rest of the microsite keeps the v1 release data | Your choice: match the résumé PDF. The two sets describe different clips and still need reconciling | In force |
| Dec 14 | Compact background on About: VIT centred above Xibotix, NUS and UTC, using official logos; no Experience tab | Your approved preview; summer-school detail pages remain linked | In force |
| Dec 14 | `Research interests:` set to `Embodied AI, Robot Learning, Video Understanding, Vision-Language Models, and Multimodal Learning` | Your choice — tightens focus around physical AI, robotics, and multimodal video (Robot Learning became Robot Perception later on Dec 14) | Replaced |
| Dec 14 | `Research interests:` line restored below the bio (`egocentric video, robot-learning data, video understanding, retrieval-augmented generation, LLMs on edge devices`) | Your request — matches the academic homepage layout (list updated later on Dec 14) | Replaced |
| Dec 14 | Internship line: `"I'm looking for internships in robot learning, video understanding, and applied LLM systems. If you're working on something similar, feel free to reach out by email."` | Your choice (Option 4 without `egocentric`, keeping `video understanding` broad). Later on Dec 14 it became robot perception, and the closing sentence became "Feel free to reach out." | Replaced |
| Dec 14 | Xibotix bio paragraph updated with VIT TBI startup context, IIT Bombay Techfest demo, RAG + Qwen 2.5 / `llama.cpp` stack, and `3–5 seconds to 1.5–3 seconds` latency reduction | Your choice — aligns bio with résumé PDF and repo README | In force |
| Dec 14 | Bio names `"public dataset on Hugging Face"` and links `"Hugging Face"` directly to the EgoAnnotate dataset | Your choice (Option 1) — makes it immediately clear where the dataset is published | In force |
| Dec 14 | Bio projects paragraph expanded: `EgoAnnotate` and `CompanyBrain` in two sentences, detailing CompanyBrain's ingestion, keyword + vector search, citations, and database-enforced workspace permissions | Your choice (Option 1) — balances CompanyBrain's depth with EgoAnnotate | In force |
| Dec 14 | Bio updated: opens with `VIT Vellore` (plain text) and `"translate human movement to robots"`, lists `"My recent projects are"` (`EgoAnnotate` and `CompanyBrain`, dropping smaller projects), includes both 2024 summer schools, and removes the `Interests:` line | Your choices — keeps copy concise, plain, and up to date (projects sentence expanded later on Dec 14) | Replaced |
| Dec 14 | Internship line: `"I'm looking for internships in robot learning and video understanding."` | Your choice (replaced later on Dec 14) | Replaced |
| Dec 14 | Summer-school headings on the home page use short name + place (`VR summer school, UTC Compiègne, France` and `Summer school, NUS Singapore`), while `/experience/<id>` keeps the full university name | Your request — makes the short name and location scannable on the home page without duplicating the place line on the detail page | In force |
| Dec 14 | Deepfake Detection's results and data follow your résumé and the GitHub repo; where the deck disagrees, the repo wins | Your request. The repo's notebook is the record of what was actually run (`19,202` train / `2,200` val at `256×256`, M1; `94.43%` test / `88.9%` val from résumé + README) | Replaced |
| Dec 14 | Your Deepfake Detection teammates are not named on the site; the pages say "a team of five" | Your choice | In force |
| Dec 14 | No images from the Deepfake Detection deck go on the site; the project keeps its thumbnail drawing | The face grids show real people, including children; the notebook screenshots are code; the architecture figure is from the MesoNet paper | In force |
| Dec 14 | Deepfake Detection is credited as Team 8's project, a team of five, and its write-up says "we" | Your team's deck lists five members | Replaced |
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
| Dec 12 | EgoAnnotate numbers come from the v1 release: `30,287` frames, `174` caption windows, `248` events, `130` labels, `3.5 GB`. The résumé page uses them too | The older `52,474` / `132` / `4.3 GB` counted clips that were not released (replaced Dec 14 for the listing, résumé and microsite hero) | Replaced |
| Dec 12 | EgoAnnotate credit mirrors the dataset card: `"Pipeline by Taher Panbiharwala · dataset built with Zainab Barwaniwala"`, with both names in the citation & Dataset JSON-LD | It matches the Hugging Face card and its citation | In force |
| Dec 12 | A dark "research lab" look with a light toggle | Your first pick. Replaced the same day by light only | Replaced |
| Dec 12 | An updates timeline and an updates page | Your first pick. Removed on Dec 13 | Replaced |
| Dec 12 | An interactive hero with a skill map and rotating taglines, plus an interactive skill graph | From the first plan. The map was removed on Dec 12; the taglines and graph on Dec 13 | Replaced |
| Dec 12 | Internship line in your deck's wording: `"Open to internships in robot-learning data & video understanding."` | You asked for the deck's wording (replaced Dec 13 with plain sentence) | Replaced |

---

## Change log

The site was last changed on Dec 23 by the push of the Google verification tag (`911384c`); later commits that only touch this file don't change it. Newest first.

| Date | Change | Detail |
| --- | --- | --- |
| Dec 23 | Google verification tag | Commit `911384c`, pushed to `main` with these records. One line in `src/layouts/BaseLayout.astro` puts the tag on every page; nothing visible changes. The Astro check and production build pass |
| Dec 22 | Manoo heading in sentence case | Commit `869bcd3`, pushed to `main` with these records. "The Goal" became "The goal". The Astro check and production build pass |
| Dec 22 | Manoo and NUS wording | Commit `4f503c0`, pushed to `main` with these records. Three Manoo chapter headings, the hero line and its description, and the opening sentence on the NUS page. The Astro check and production build pass |
| Dec 22 | Résumé page and project pages updated | Commit `5f0da30`, pushed to `main` with these records. The résumé page shows an image of the PDF (`public/resume/resume-preview.jpg`). Deepfake Detection has four chapters and a shorter text; its pipeline steps now open Results, because the old training link hid the heading. CompanyBrain's hero lost the answer replay. Manoo is 3rd on Projects with a new summary. CrazyWorld VR's line no longer says "Unity and C#". Tighter chapters on five pages. The Astro check and production build pass |
| Dec 22 | Deepfake Detection page shortened | Commit `7a11802`, pushed to `main` with these records. Five chapters instead of six; removed the data chapter, the drawn face with its patch tabs, the hero metrics and the "Six places, from our presentation" line; new tagline and pipeline labels. The credits no longer say "The face is a drawing", since the page has no face. The Astro check and production build pass |
| Dec 22 | AI Waiter page shortened | Commit `20804ea`, pushed to `main` with these records. Six chapters instead of eight; removed the order replay, route tracer, dish-matching examples, proposal table, sample conversation, orders chapter, What's next chapter and the longer notes on the scores; new hero text and plainer headings. The Astro check and production build pass |
| Dec 22 | AI Waiter data diagram moved | The four-step diagram now sits under the data chapter's heading, above the text and the scenarios table, in `src/components/ai-waiter/Data.astro` |
| Dec 22 | Manoo page shortened again | Commit `3d3cbb0`, pushed to `main` with these records. The retrieval explorer and worked example are gone; model is now 04 and rules 05, titled "Guidelines for safe responses"; removed the "not tested guarantees" note, the greeting and pronunciation text and part of the timing note; "Python" is off the hero line; wider text and tighter chapter spacing, on this page only. The Astro check and production build pass |
| Dec 22 | Plant Disease and Manoo pages simplified | Your commit `867ebce`, pushed and live ([GitHub Actions run 51133408881](https://github.com/TaherPanbiharwala/TaherPanbiharwala.github.io/actions/runs/51133408881) passed). Manoo: text-only hero, no brief, knowledge cards or chat example, plainer device descriptions. Plant Disease: no comparison table in Why, larger "Test set" heading |
| Dec 22 | Page edits pushed | The Plant Disease and Manoo edits below (`1245c22`), pushed to `main` with these records; the Astro check and production build passed first |
| Dec 21 | Plant Disease page shortened | Six chapters instead of seven, with training inside "Fine-tuning MobileNetV2"; removed the phase toggle, the 30-epoch chart, the parameter counts, the keyword-matching note and examples, the F1 lines under the photo pairs and the text under the result cards; new hero text and a four-step pipeline |
| Dec 21 | Manoo What's next chapter cut down | Now "Code and credits" (tab "07 code"): the idea cards and intro line are gone, and the card is more compact |
| Dec 21 | Plant Disease data heading changed | "Two datasets" is now "From lab photos to field photos"; the line reads "I started with a model trained on PlantVillage's lab photos, then trained it further on PlantDoc's photos of real plants." |
| Dec 21 | Plant Disease chapter renamed | "What's next" is now "Code and credits", without the intro line; the anchor is `#code`, and the tab reads "06 code" since the page went to six chapters |
| Dec 21 | Plant Disease What's next cards removed | The six cards (a fair baseline, error review, other set-ups, more rare-class data, on a phone, what it looks at) are gone, with their styles, from `src/components/plant-disease/Next.astro` |
| Dec 21 | Merged branches deleted | `xibotix`, `ai-waiter`, `deepfake` and `codex/company-brain` deleted locally and on GitHub after checking each was fully merged into `main`; `main` is the only branch. No page changed |
| Dec 21 | Worktrees removed | `~/Desktop/xibotix`, `~/Desktop/ai-waiter`, `~/Desktop/deepfake` and `~/.codex/worktrees/company-brain/portfolio` deleted after checking every branch was fully merged into `main`; their dev servers (ports 4330, 4331, 4341) and a Playwright process were stopped first. The main folder's `.tooling` was untouched. No page changed |
| Dec 21 | CompanyBrain revisions deployed | Worktree commit `a21bdef` merged as `ea620e1`; GitHub Pages run `50959279252` passed. See Recent project-page changes for details. |
| Dec 21 | Merged and pushed | `xibotix` (Manoo), `ai-waiter` and `deepfake` merged into `main` (`f5e1ae7`, `e500da8`, `1255833`) and pushed with the records commit `38a50ee`; the deploy run passed and the three pages are live. Overlaps fixed by hand: project order (Manoo 4, AI Waiter 5, Deepfake Detection 6, CrazyWorld VR 7) and this file |
| Dec 21 | Manoo work committed | Committed on the `xibotix` branch with these records |
| Dec 21 | Manoo (Xibotix) page built | New microsite on the `xibotix` branch: hero, clickable pipeline, seven chapters, a retrieval explorer with 8 preset questions and a lip-sync demo. New files in `src/components/xibotix/`, `src/data/xibotix/`, `src/scripts/xb/`, `public/xibotix/`, plus `src/pages/projects/xibotix.astro` and `src/content/projects/xibotix.md` |
| Dec 21 | Links to the Manoo page | Manoo is 4th on Projects with a new voice thumbnail; the About row's Xibotix description and "Manoo" in the bio link to the page; the Projects page description mentions it |
| Dec 21 | New data script | `npm run data:xibotix` fetches the xibotix repo's files at `089e9af` (checked by SHA-256), re-computes the retrieval with the cached embedding model, counts the knowledge base, computes the mouth-servo values and makes a 22 KB MP3 |
| Dec 21 | Branch `ai-waiter` pushed to GitHub | `7ccbb9f` and the records-only commit after it are on `origin/ai-waiter`; not merged, so no deploy ran |
| Dec 21 | AI Waiter microsite built and committed | Hero that replays an order conversation and ends in a kitchen ticket, clickable pipeline, eight chapters, a route tracer, worked dish-matching examples and six tables. New files in `src/components/ai-waiter/`, `src/data/ai-waiter/`, `src/scripts/aw/` and `src/components/kit/DataTable.astro` |
| Dec 21 | AI Waiter project row | Now a microsite. The summary drops voice and "guaranteed JSON orders"; the context line reads "Solo build · Team Biscuit, Samsung PRISM hackathon"; "Demo video" became "Model & data"; Pydantic and Transformers added to its skills; the thumbnail's "asr" label became "chat". The four metrics and the résumé bullets are unchanged |
| Dec 21 | Worktree for the AI Waiter work | `~/Desktop/ai-waiter`, branch `ai-waiter`, created from `80b537a` |
| Dec 21 | Deepfake Detection page rebuilt | Microsite on the `deepfake` branch with a drawn-face hero, clickable pipeline, six chapters, a 32-epoch curve with replay and a 2,200-dot chart with a slider. New files in `src/components/deepfake/`, `src/data/deepfake/` and `src/scripts/df/`, plus `src/pages/projects/deepfake-detection.astro` |
| Dec 21 | Deepfake Detection numbers corrected | The project row and the NUS page say 89.0% validation accuracy instead of 94.43% test accuracy; Flask is off the skills list |
| Dec 21 | NUS summer school dates | June 2024 instead of `Jun 2024 – Jul 2024`, on the NUS page, the project row and the project page |
| Dec 21 | Line chart options | `LineChart.astro` can start its scale above 0 and offer a replay; both are off unless a page asks for them |
| Dec 21 | Pushed and deployed | `1bdb9c8` CompanyBrain rebuild, `a5a9099` Plant Disease rebuild and `d102181` records, pushed to `main`; the deploy run passed and both pages are live |
| Dec 21 | Plant Disease page rebuilt | Microsite with a lab-vs-field photo hero, clickable pipeline, seven chapters, a phase toggle, a 30-epoch training chart and per-class F1 with real class names. New files in `src/components/plant-disease/`, `src/data/plant-disease/`, `src/assets/plant-disease/` and `src/components/kit/LineChart.astro` |
| Dec 21 | Plant Disease project row | Now a microsite; the fourth metric is 47% weighted F1 (test) instead of 50.1% |
| Dec 21 | Plant Disease fixes after browser testing | Photo pairs load immediately, so switching tabs shows no blank tiles; copy checked against the notebook (fixed 20 epochs with no early stopping; BatchNorm stays fixed only in frozen layers) |
| Dec 21 | CompanyBrain fixes after browser testing | Pipeline re-laid out, evaluation score cards made full width, the permissions toggle reworded as hypothetical, and the gbrain credit list corrected |
| Dec 21 | CompanyBrain page rebuilt | Hero replaying a recorded answer, clickable pipeline, eight chapters, an explorer with all ten recorded answers, a two-person permissions toggle, and a three-part evaluation. New files in `src/components/companybrain/`, `src/data/companybrain/` and `src/scripts/cb/` |
| Dec 21 | Nango claim removed | The page calls the Drive connector designed, not built; the project summary no longer lists connectors; the web résumé bullet drops the Nango clause |
| Dec 21 | CompanyBrain dates | `Jul – Sep 2026` on the page and project row |
| Dec 21 | Claude Doc brought up to date | It had stopped at Dec 14 (rev 29); it now mirrors this file, including the commits through `37081c4` |
| Dec 21 | CompanyBrain walkthrough added | New page `/projects/companybrain`, commit `37081c4`; details under Recent project-page changes |
| Dec 18 | EgoAnnotate story refined | Commit `fca601c`: the guided-story layout and removals listed under Recent project-page changes |
| Dec 17 | Project pages and EgoAnnotate pipeline refined | Commit `df40d55`: tighter section spacing on project pages, a clearer hand-landmark frame, and edits to the EgoAnnotate hero and Why chapter |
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

34 items are open: 16 need your answer, 14 are for you to do outside the site, and 4 are clean-ups I can do when you say. (Checked items record questions already answered.)

### Needs your answer

- [x] Deepfake Detection page: merge its branch into `main` and push? — *Done Dec 21: merged and pushed.*
- [x] Push the Dec 13 and Dec 14 website updates to `main` for GitHub Pages deployment.
- [x] Manoo page: merge its branch into `main` and push? — *Done Dec 21: merged and pushed.*
- [ ] What does the 2.8 s voice clip on the Manoo page say? I'll add it as a transcript.
- [ ] Write about the NUS and UTC summer schools. The photos are in, but each page has only a one-line opener so far (`src/content/summer-schools/nus.md` and `utc.md`).
- [ ] NUS programme name: your certificate photo shows the **Global Academic Internship Programme**; the site says `"Summer school"`. (Dates settled Dec 21: June 2024.)
- [ ] Check the photo captions. Château de Chantilly was identified from the photo, and the Universal Studios Singapore photo was moved from the France batch to the NUS page.
- [x] Add Deepfake Detection and CrazyWorld VR to the web résumé and the PDF? — *Decided Dec 14: the web résumé stays as it is.*
- [x] Deepfake Detection credit: presentation photo shows Team 8. — *Settled Dec 14: pages now credit a team of five.*
  - [x] Name your four teammates on the Deepfake Detection page? — *Decided Dec 14: keep them unnamed. The pages say "a team of five".*
  - [x] Your own part in Team 8's project, so the page can say what you did. — *Answered Dec 21: everything except the slides.*
- [ ] Your older résumé also lists your IEEE RAS Club role (`Senior Core Member`, Dec 2024). Add it to Experience & education?
- [x] Research interests line: add `"physical AI"` or tweak the list (`egocentric video, robot-learning data, video understanding, retrieval-augmented generation, LLMs on edge devices`)? — *Settled Dec 14: updated to `Embodied AI, Robot Learning, Video Understanding, Vision-Language Models, and Multimodal Learning`.*
- [ ] RLHF line in the EgoAnnotate site's Why chapter: switch to the ImageNet comparison, use the reworded RLHF version, or keep it? (Your deck uses the same comparison.)
- [x] Xibotix latency: the deck says `5–7 s` to under `3 s`; the site and résumé say `3–5 s` to `1.5–3 s`. — *Confirmed Dec 14: bio uses `3–5 seconds to 1.5–3 seconds` (matching résumé PDF and `xibotix.md`).*
- [ ] Xibotix dates: the deck says `Nov–Dec 2025`; the site says `Nov 2025 – Jan 2026`.
- [ ] Project dates: the deck says EgoAnnotate `Jun 2026`; the site says `Sep 2026`. (CompanyBrain settled Dec 21: `Jul – Sep 2026`.)
- [x] Plant Disease weighted F1: use `50.1%` from the résumé; the repo README says `47%`.
- [x] AI Waiter credit: the project page already says `"Team Biscuit, VIT Vellore"`. Keep it, or name your teammates instead? — *Decided Dec 21: teammates stay unnamed ("Team Biscuit, a team of three"); you built the whole project, so the page says "Solo build".*
- [x] AI Waiter microsite: merge its branch into `main` and push? — *Done Dec 21: merged and pushed.*
- [ ] How far did Team Biscuit get in the Samsung PRISM hackathon? The README mentions a Round 2 demo; the page doesn't mention a result.
- [ ] The Drive link on `"AI Intern"` in your résumé: what it is, and whether it should be public.
- [ ] `GX010057` on Hugging Face: about `0.8 GB` of its video and annotations are public but not part of the v1 release. Remove it, or add it to the release?
- [ ] More projects: any repos to hide besides `Etch-A-Sketch`?
- [ ] EgoAnnotate site: keep or remove the field-of-view note (about `100°`) and the `29.97 fps` detail, both left in after the setup table went?
- [ ] EgoAnnotate hero: it shows the PDF's `52,474` hand records beside the v1 release's `248` events and `130` labels. Reconcile the two number sets?
- [ ] EgoAnnotate captions chapter names the model `Qwen 3.8 Max`. Is that the exact model name?
- [ ] Two open items look outdated: the RLHF line (the rewritten Why chapter no longer has it) and "More projects" (that list is gone). Close or reword them?

### For you, outside the site

- [ ] Update the résumé PDF. It still says `52,474` hand records, `132` caption windows and `4.3 GB`; it has no Deepfake entry. The résumé page shows an image of this PDF, so replace `resume-preview.jpg` at the same time.
- [x] Add the test run behind the `94.43%` to the Deepfake-Detection notebook on GitHub. — *Settled Dec 21: there was no test run; 94.43% is the training accuracy of the last epoch.*
- [ ] Deepfake-Detection README on GitHub: it calls `94.43%` test accuracy, gives validation as `88.9%` (it is 89.0%) and says pre-trained weights were used, which the repo doesn't support. I can fix it when you say.
- [ ] Your older résumé makes the same claims about Deepfake Detection. The PDF on the site doesn't mention the project.
- [ ] Check where you say `"about 30 minutes"` (résumé, deck, dataset page). The released clips add up to about 17 minutes.
- [ ] Your personal email shows in the public repo's commit history. GitHub's "Keep my email address private" setting gives you a no-reply address for future commits.
- [ ] CompanyBrain: remove the Nango / Google Drive sync claim from the GitHub README and the résumé PDF, which the résumé page now shows (the connector was designed, never built), and consider changing the PDF's dates to `Jul – Sep 2026`.
- [ ] Plant Disease résumé PDF: the `50.1%` weighted F1 is the validation score; on the test set it is `47%`. Say "validation" or use the test figure.
- [ ] Plant Disease README: its Weights & Biases link goes to a private project (visitors see "page not found"), and "Pre-trained on: 10,878 images" is the size of your PlantVillage check set, not the model's training data.
- [ ] Manoo photos or video: put them in `~/Desktop/Portofolio /.tooling/downloads/xibotix/` and I'll add them to the page.
- [ ] Xibotix résumé bullet: the PDF says "500+ conversation dataset" and "Gemma, LLaMA variants"; the repo shows about 480 single-turn Q&A pairs and Gemma 2B, Qwen 2.5 3B and Qwen 2.5 1.5B.
- [ ] xibotix README: it lists "text-only interaction" as a limitation although the repo has the voice loop, gives 1.5–4 s where the résumé says 1.5–3 s, and its clone line is a broken link.
- [ ] AI Waiter README and résumé PDF: the BLEU-4 84.45 and slot F1 1.00 come from an evaluation where every scored output contained its reference word for word; say what they compared, or re-run the evaluation on what the model generates. The README also still says "voice in, voice out", links a Streamlit demo that no longer runs, and its clone instructions name the old repo `Samsung-Prism`.
- [ ] Google Search Console: click Verify, submit `sitemap-index.xml`, then request indexing for the home page and `/projects/`.
- [ ] Link to the site from your GitHub profile (its website and bio fields are empty), LinkedIn, Hugging Face, your project READMEs and the résumé PDF, so Google connects it with your name.

### Clean-ups I can do when you say

- [ ] Remove the unused Python package `scikit-learn` from `tools/pyproject.toml`, left over from the skill map. (`fastembed` is used again by `npm run data:xibotix`.)
- [ ] Rename the project folder to drop its trailing space, which breaks some tools.
- [ ] Upgrade Node and Astro to clear a moderate Astro security advisory. It is low risk for a static site.
- [ ] Delete four EgoAnnotate components no page uses any more: `Explore.astro`, `Explorer.astro`, `MergeDemo.astro`, `FileTree.astro` (and `src/scripts/ego/explorer.ts`).

---

## Profile & context

- **Background:** B.Tech CSE student at VIT Vellore (2023–2027), CGPA `8.71`. Works on LLMs, RAG, computer vision (MediaPipe hand tracking, VLM captioning), and edge inference (`llama.cpp`). Writes Python mostly, plus TypeScript (used Bun for CompanyBrain).
- **Handles:** GitHub & Hugging Face handle `TaherPanbiharwala`.
- **Style preferences:** Prefers shipping fast without gold-plating and asks for explanations of unfamiliar concepts before committing to them.

---

## How this doc stays current

This file and the Claude Doc (`4746cbfe-7723-4418-a7d5-e8040c1649b0`) hold the same content and are updated together, in the same session as each change or decision:

- A new row at the top of the **Change log**, and at the top of **Decisions** when a choice is made (marking any superseded decision `Replaced`).
- **Open items** checked off or added, with the counts in the section's lead updated.
- **Current state** and the **Change log** live-status line updated after every deploy.
- The date at the top, which shows when both were last updated.

You can edit either one directly or leave a comment on the Claude Doc; edits and comments are read at the start of the next session and copied to the other.
