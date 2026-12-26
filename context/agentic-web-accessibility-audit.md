# Agentic Web Accessibility Audit — Blog & Quizzes

**Date:** 2026-12-26
**Scope:** `cyberchecklist.app` — blog index/posts, all six checks, and the agent-facing surfaces (`robots.txt`, `sitemap.xml`, `llms.txt`, JSON-LD, HTTP headers, 404/redirect behavior).
**Method:** Read-only audit. Evidence from source files, prerendered build output (`.next/server/app/**/*.html`), and live probes against a local production server (`next start`). No code was changed.

---

## 1. Executive summary

| Surface | Verdict | Notes |
|---|---|---|
| Blog posts (`/en/blog/[slug]`) | **Good** | Fully server-rendered article HTML, `BlogPosting` + `BreadcrumbList` JSON-LD, canonical + hreflang, OG article metadata, listed in sitemap and `llms.txt`. |
| Blog index (`/en/blog`) | **Adequate** | SSR list of posts with links and descriptions; only `BreadcrumbList` JSON-LD (no `Blog`/`ItemList`). |
| German blog (`/de/blog/*`) | **Misleading** | English article body served under `<html lang="de">`, German UI labels, German `llms.txt` titles, and German canonical/hreflang. |
| Quizzes (`/en|de/*-check`, `rules-finder`) | **Weak** | Intro copy is SSR, but questions/options are not in visible HTML text (only in the RSC payload). `risk-check` exposes only Q1. No quiz JSON-LD. |
| `robots.txt` | **Partial** | Allows `*` (AI crawlers permitted), but has a stale path and misses one result route; no explicit AI policy. |
| `sitemap.xml` | **Good** | 24 URLs, both locales, all tools and posts; result pages excluded. Minor `lastmod` issues. |
| `llms.txt` | **Good, fragile** | Valid llmstxt.org structure, served at `/llms.txt`; hand-maintained and already inconsistent with rendered German pages. |
| Content negotiation / machine-readable endpoints | **Missing** | No `Accept: text/markdown`, no `llms-full.txt`, no JSON/markdown quiz endpoint. |
| Error handling for agents | **Poor** | Unknown routes 307-redirect to `/` instead of returning 404. |

**Bottom line:** Blog content is genuinely agent-friendly. Quizzes are *discoverable* (sitemap, `llms.txt`, metadata) but not *readable* by an agent that fetches the HTML and extracts visible text — the questions only exist inside the client component's serialized props. The German blog and the error/robots handling contain correctness bugs that will confuse agents and search engines.

---

## 2. What works

- **Blog posts are fully server-rendered.** `src/app/[lang]/blog/[slug]/page.tsx` renders `<article>`, `<h1>`, `<h2>`/`<h3>`, paragraphs, lists, and links into the initial HTML. Verified: `/en/blog/nis2-compliance-guide-smes` returns 54 KB of HTML with 5 `<h2>` elements and the full article text.
- **Blog structured data.** Each post emits `BlogPosting` (headline, description, `datePublished`, `dateModified`, author, publisher, `mainEntityOfPage`) and `BreadcrumbList` JSON-LD. `generateMetadata` emits `og:type=article`, `article:published_time`, `article:modified_time`, `article:author`, canonical, and `en`/`de`/`x-default` hreflang.
- **Discovery surfaces.** `robots.txt` allows `*`; `sitemap.xml` lists 24 URLs (home, 6 tools, blog index, 4 posts × 2 locales); `public/llms.txt` follows the llmstxt.org layout (H1, blockquote summary, H2 sections, link lists) and is served at `/llms.txt` with `text/plain; charset=UTF-8`.
- **Locale defaulting.** `src/proxy.ts` redirects locale-less paths to `/en` when no `Accept-Language` header is present, so an agent hitting `/blog` lands on `/en/blog`.
- **Result pages and `/sys` are excluded.** All `*/result` pages and `/en|de/sys` emit `<meta name="robots" content="noindex, nofollow">` and are absent from the sitemap.
- **Quiz metadata.** Each quiz page has a localized title, description, canonical, hreflang, and OG/Twitter tags.

---

## 3. Findings

| ID | Area | Severity | Finding |
|---|---|---|---|
| F1 | Quizzes | High | Questions and options are not in visible SSR text |
| F2 | Quizzes | High | No machine-readable quiz representation (JSON-LD, markdown, JSON) |
| F3 | German blog | High | `/de/blog/*` serves English content while claiming German |
| F4 | Blog JSON-LD | Medium | `inLanguage` hardcoded to `"en"` on German pages |
| F5 | Error handling | Medium | Unknown routes 307-redirect to `/` instead of 404 |
| F6 | `robots.txt` | Medium | Stale `/assessment/result` rules; missing `/insurance-readiness-check/result` |
| F7 | AI policy | Medium | No explicit AI crawler policy or content-usage signal |
| F8 | `llms.txt` | Low | Hand-maintained; German entries describe content the pages do not render |
| F9 | Blog index | Low | No `Blog`/`ItemList` JSON-LD; home has no `WebSite` JSON-LD |
| F10 | Sitemap | Low | `lastModified: new Date()` on all tool pages; redundant priority ternary |
| F11 | Quiz UI | Low | Hardcoded English strings in quiz components on German pages |

### F1 — Quiz questions are not in visible SSR text (High)

`src/components/quiz/QuizFlow.tsx:39` initializes `phase` to `"intro"`, and `QuizFlow.tsx:85` returns only the intro card while `phase === "intro"`. The questions are passed as props and therefore appear in the RSC payload, but not in the rendered DOM.

Evidence from `/en/gdpr-check`:

- The first question string occurs twice in the HTML, both inside serialized RSC data (`\"questions\":[{\"id\":\"gdpr-1\"...` and `props:localizedQuiz`), never in visible text.
- Visible text after stripping `<script>`/`<style>` is 750 characters: title, subtitle, intro paragraph, "10 questions", "4–5 minutes", "Start the Check", footer. No question text, no options.

`src/app/[lang]/risk-check/AssessmentFlow.tsx` renders the first question immediately, so `/en/risk-check` exposes Q1 and its options in visible text — but Q2–Q10 are still absent. `src/app/[lang]/rules-finder/RulesFinder.tsx` has the same intro-phase pattern as `QuizFlow`.

**Impact:** An agent that fetches the page and extracts text (or uses a text-only browser) sees a marketing intro and a "Start" button, with no way to know what the check asks. It cannot summarize, answer, or cite the quiz content. The RSC payload is technically present but is not a stable or documented interface.

### F2 — No machine-readable quiz representation (High)

There are no route handlers (`src/app/**/route.ts` does not exist) and no `llms-full.txt`. Requests with `Accept: text/markdown` return the same `text/html` page (verified on `/en/blog/nis2-compliance-guide-smes` and `/en/gdpr-check`). Quiz pages emit only the layout-level `Organization`/`WebApplication` JSON-LD — no `Quiz`, `Question`, or `FAQPage` schema.

**Impact:** Agents have no structured way to ingest quiz questions, categories, or scoring logic. The only machine-readable copy is the RSC payload, which is an implementation detail.

### F3 — German blog pages serve English content (High)

`src/app/[lang]/blog/[slug]/page.tsx` loads the post via `getPostBySlug(slug)` from `content/blog/*.md`; there is no locale parameter and no German content directory. On `/de/blog/nis2-compliance-guide-smes`:

- `<html lang="de">`, German UI labels ("Veröffentlicht", "Min. Lesezeit", "Kernpunkte"), German canonical and hreflang.
- `<title>`, `<h1>`, description, takeaways, and body are all English ("NIS2 Directive Explained: A Pragmatic Guide for SMEs").
- `public/llms.txt:34-37` advertises German titles ("NIS2-Richtlinie erklärt: Ein pragmatischer Leitfaden für KMU") and German descriptions that the pages do not contain.

**Impact:** Language detection by agents and search engines is wrong. An agent trusting `lang="de"` or the German `llms.txt` entry will summarize or quote content that is not on the page. This is also a duplicate-content signal (English body under two locales).

### F4 — Blog JSON-LD hardcodes `inLanguage: "en"` (Medium)

`src/app/[lang]/blog/[slug]/page.tsx:86` sets `inLanguage: "en"` unconditionally. Verified on `/de/blog/nis2-compliance-guide-smes`: the `BlogPosting` block contains `"inLanguage":"en"` while the document is `lang="de"`.

**Impact:** Contradictory language signals between HTML and structured data; agents that read JSON-LD will classify German URLs as English.

### F5 — Unknown routes redirect instead of 404 (Medium)

- `src/app/[lang]/[...catchAll]/page.tsx:4` calls `redirect("/")`.
- `src/app/[lang]/not-found.tsx:4` also calls `redirect("/")`.

Verified: `/en/nonexistent-page` → `307 Location: /`; `/de/nonexistent-page` → `307 Location: /`; `/nonexistent` → `307 Location: /en/nonexistent` → `307 Location: /`. By contrast, `/en/blog/nonexistent` correctly returns `404` (the blog route calls `notFound()` and the catch-all does not intercept it).

**Impact:** Agents cannot distinguish a missing page from the home page, and a crawler following a stale link is silently redirected to unrelated content. Soft-404 behavior also wastes crawl budget.

### F6 — `robots.txt` is stale and incomplete (Medium)

`src/app/robots.ts:12-13` disallows `/en/assessment/result` and `/de/assessment/result`, which do not exist (the route is `/risk-check/result`). The file omits `/en/insurance-readiness-check/result` and `/de/insurance-readiness-check/result`, which do exist and are `noindex`.

**Impact:** Minor for indexing (the pages carry `noindex` anyway), but the file is inaccurate and the missing rule means the insurance result pages are only protected by the meta tag.

### F7 — No explicit AI crawler policy (Medium)

`src/app/robots.ts:6` has a single `userAgent: "*"` rule. There is no explicit allow for AI search/agent crawlers, no disallow for training crawlers, and no `Content-Signal` or `X-Robots-Tag` header on responses (verified: both headers absent on blog and quiz responses).

**Impact:** The site currently permits all AI usage by default, including model training. If the intent is "allow AI search and agents, disallow training", that intent is not expressed anywhere machine-readable.

### F8 — `llms.txt` is hand-maintained and already inconsistent (Low)

`public/llms.txt` is a static file. It lists all six tools and four posts in both languages, but the German post entries (lines 34–37) use German titles/descriptions that do not match the rendered pages (see F3). Any new post or route requires a manual edit; `docs-sync.instructions.md` documents this as a manual step.

**Impact:** Drift between `llms.txt` and the actual site; agents may cite titles that do not exist on the page.

### F9 — Blog index and home structured data (Low)

`/en/blog` emits only `BreadcrumbList` (plus the layout `Organization`/`WebApplication` graph). There is no `Blog`, `CollectionPage`, or `ItemList` describing the post list. The home page has no `WebSite` JSON-LD (no `name`/`url`/`inLanguage`/`potentialAction`).

**Impact:** Agents get less explicit structure for the blog collection and site identity, though the HTML links are present and crawlable.

### F10 — Sitemap `lastModified` and priority (Low)

`src/app/sitemap.ts:23,31` uses `new Date()` for the home page and every tool page, so `lastmod` changes on every build regardless of content changes. `sitemap.ts:33` has `priority: path === "/blog" ? 0.8 : 0.8`, a no-op ternary.

**Impact:** `lastmod` is not a reliable freshness signal; agents that prioritize by `lastmod` will see constant churn.

### F11 — Hardcoded English strings in quiz components (Low)

`src/components/quiz/QuizFlow.tsx:104` renders "No account required · No personal data collected" in English on both locales. `src/app/[lang]/rules-finder/RulesFinder.tsx:91` has the same hardcoded line, and `RulesFinder.tsx:125` has a hardcoded "Choose your answer" legend. These appear in visible SSR text on German quiz pages.

**Impact:** Minor language inconsistency in the text agents extract from German pages.

---

## 4. Recommendations

Ordered by impact. The first three directly address the "can agents read the content" question; the rest are correctness and policy fixes.

### P1 — Expose quiz questions in SSR HTML (High)

Render the question list in the initial HTML, not only after the client-side "Start" click. Options:

- **Simplest:** render a visually hidden (or `<details>`) list of all questions and options in the server component, alongside the interactive `QuizFlow`. Agents and text browsers get the full content; the UI is unchanged.
- **Better:** make the intro phase server-rendered with the full question list visible (e.g. a "What this check covers" section), then hydrate into the interactive flow.

Do the same for `RulesFinder` and `AssessmentFlow` (which currently exposes only Q1).

### P2 — Add quiz structured data (High)

Emit JSON-LD on each quiz page describing the check: `Quiz` (or `LearningResource`/`FAQPage` if `Quiz` is not desired) with `name`, `description`, `inLanguage`, `educationalAlignment`/`about`, and the question list. Keep it in sync with the dictionary so it is localized. This gives agents a stable, documented representation independent of the RSC payload.

### P3 — Fix German blog language signals (High)

Per the chosen direction (keep the English body, mark the page as English):

- Set `inLanguage` in the `BlogPosting` JSON-LD from the actual content language (`"en"`), not the URL locale.
- On `/de/blog/*`, either set `<html lang="en">` for the article container (e.g. `lang="en"` on `<article>`) or add a visible "This article is available in English" note, and stop emitting German `hreflang`/canonical claims for English content.
- Update `public/llms.txt` German post entries to the actual English titles, or remove the German post section until translations exist.
- Consider removing `/de/blog/[slug]` from `sitemap.xml` until German bodies exist, to avoid duplicate-content signals.

### P4 — Return real 404s (Medium)

Replace `redirect("/")` in `src/app/[lang]/[...catchAll]/page.tsx` and `src/app/[lang]/not-found.tsx` with a proper not-found UI (`notFound()` / a `not-found.tsx` that renders a 404 page). Keep the locale redirect in `proxy.ts` for locale-less paths, but do not redirect unknown localized paths to the home page.

### P5 — Fix `robots.txt` and express the AI policy (Medium)

- Remove the non-existent `/en|de/assessment/result` rules.
- Add `/en|de/insurance-readiness-check/result`.
- Add explicit groups per the chosen policy: allow AI search/agent crawlers (e.g. `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-User`, `PerplexityBot`, `Google-Extended` as appropriate) and disallow training-only crawlers, or use a `Content-Signal` / `X-Robots-Tag` header if the hosting layer supports it. Document the intent in a comment, as `docs-sync.instructions.md` requires.

### P6 — Add machine-readable endpoints (Medium, optional)

If agents should be able to ingest content without HTML parsing:

- `Accept: text/markdown` negotiation via a rewrite + route handler (Next.js documents this pattern in `node_modules/next/dist/docs/01-app/02-guides/backend-for-frontend.md`), returning the raw markdown for blog posts and a markdown rendering of quiz questions.
- `llms-full.txt` generated from `content/blog` and the quiz dictionaries, so it cannot drift.
- A JSON endpoint per quiz (questions, options, categories, scoring) if programmatic use is expected.

### P7 — Small correctness fixes (Low)

- `sitemap.ts`: use real content dates for `lastModified` (post dates for posts, a build/content date for tools) and remove the no-op priority ternary.
- Blog index: add `Blog`/`ItemList` JSON-LD listing the posts.
- Home: add `WebSite` JSON-LD with `name`, `url`, `inLanguage`, and `publisher`.
- Move the hardcoded English strings in `QuizFlow.tsx` and `RulesFinder.tsx` into the dictionaries.

---

## 5. Evidence appendix

Commands used (local production server on port 3123):

```powershell
# Status, content type, and visible text
Invoke-WebRequest http://localhost:3123/en/blog/nis2-compliance-guide-smes
Invoke-WebRequest http://localhost:3123/en/gdpr-check
Invoke-WebRequest http://localhost:3123/en/risk-check
Invoke-WebRequest http://localhost:3123/en/rules-finder

# Agent surfaces
Invoke-WebRequest http://localhost:3123/robots.txt
Invoke-WebRequest http://localhost:3123/sitemap.xml
Invoke-WebRequest http://localhost:3123/llms.txt

# Content negotiation
Invoke-WebRequest http://localhost:3123/en/blog/nis2-compliance-guide-smes -Headers @{Accept='text/markdown'}

# Error handling
Invoke-WebRequest http://localhost:3123/en/nonexistent-page -MaximumRedirection 0
Invoke-WebRequest http://localhost:3123/en/blog/nonexistent -MaximumRedirection 0
```

Key observations:

- `/en/gdpr-check`: 78 KB HTML; visible text 750 chars; first question appears only in RSC payload.
- `/en/risk-check`: visible text includes Q1 and its three options; Q2–Q10 only in RSC payload.
- `/de/blog/nis2-compliance-guide-smes`: `<html lang="de">`, English `<title>`/`<h1>`/body, `"inLanguage":"en"` in JSON-LD.
- `/en/nonexistent-page`: `307` → `/`; `/en/blog/nonexistent`: `404`.
- `robots.txt`: disallows `/en|de/assessment/result` (non-existent), omits `/en|de/insurance-readiness-check/result`.
- `Accept: text/markdown` returns `text/html` (no negotiation).
- No `Content-Signal` or `X-Robots-Tag` headers on blog or quiz responses.

---

## 6. Resolution status (2026-12-26)

Implemented after the audit was approved:

| ID | Status | Change |
|---|---|---|
| F1 | Fixed | All six check pages render a server-side `QuizPreview` (collapsible `<details>`) with every question + option. Verified in visible SSR text: 10/10 (gdpr), 12/12 (nis2), 9/9 (ai), 10/10 (insurance), 10/10 (risk), 3/3 (rules-finder), in EN and DE. |
| F2 | Fixed | New `QuizStructuredData` component emits schema.org `Quiz` JSON-LD (localized `inLanguage`, one `Question` per item) on every check page. |
| F3 | Fixed | `/de/blog/[slug]`: `<article lang="en">`, visible German-only-English note (`blog.englishOnlyNote`), `llms.txt` DE section now lists the real English titles with an explicit English-only hint. |
| F4 | Fixed | Blog JSON-LD `inLanguage: "en"` now matches the actual content language and the `lang` attribute on the article. |
| F5 | Fixed | `[...catchAll]` and `not-found.tsx` render a real 404 page (verified 404 for `/en/nonexistent-page`, `/de/foo/bar`, `/en/blog/nonexistent`); locale-less paths still 307-redirect via the proxy. |
| F6 | Fixed | `robots.ts` rewritten as a rules array: stale `/assessment/result` removed, `/risk-check/result` and `/insurance-readiness-check/result` added. |
| F7 | Fixed | `robots.txt` explicitly disallows training harvesters (GPTBot, CCBot, ai2bot, Amazonbot, Applebot-Extended, Bytespider, Meta-ExternalAgent, Timpibot); AI search/agent crawlers (OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User, PerplexityBot, Google-Extended) remain allowed under `User-Agent: *`. |
| F8 | Partial | `llms.txt` DE blog section corrected and AI-policy note added; automated generation (drift-proofing) not implemented. |
| F9 | Open | `Blog`/`ItemList` and `WebSite` JSON-LD not added (optional). |
| F10 | Open | Sitemap `lastModified` churn not changed (optional). |
| F11 | Open | Hardcoded English strings in quiz components not moved to dictionaries (cosmetic). |

Docs synced per `docs-sync.instructions.md`: README (feature list, structure tree), `public/llms.txt`, `src/app/robots.ts` (reason comments), `.github/instructions/quiz-patterns.instructions.md` (new required touch points for check pages).
