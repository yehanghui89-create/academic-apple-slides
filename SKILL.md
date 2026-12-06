---
name: academic-apple-slides
description: >-
  Plans, designs, builds, and visually verifies Apple Keynote-inspired,
  zero-dependency single-file HTML presentations (and optional vector PDFs) for
  academic literature reviews (组会文献分享) and research progress updates
  (科研进度汇报). Use when the user asks to create a research presentation,
  group meeting deck, paper sharing slides, literature review HTML, or turn a
  paper PDF or experiment notes into an animated web presentation. Do not use
  for static PDF document editing, general landing pages, or non-presentation
  web apps.
---

# Academic Apple Slides

Creates cohesive, publication-grade, single-file HTML presentations in a unified
Apple Light Gallery aesthetic (optional unified Dark Keynote on explicit
request) for two academic scenarios: **Literature Review (组会文献分享)** and
**Research Progress Update (科研进度汇报)**.

## Non-Negotiable Invariants

1. **Zero-Dependency Offline Single File**: Output one self-contained `.html`
   file (inline CSS/JS, inline SVG, WebP-compressed Base64 raster images,
   pre-rendered KaTeX HTML + WOFF2-only CSS). Target total size **≤ 2.5 MB**.
   Must open cleanly via `file://` with no internet access.
2. **Unified Visual Polarity (NO Alternating Light/Dark Flash)**: Default to
   **unified Apple Light Gallery** (`#F5F5F7` canvas + `#FFFFFF` cards) across
   all slides. **Never** alternate dark and light slide-by-slide (which causes
   projector strobe). Only use unified Dark Keynote (`#000000` + `#1C1C1E`) when
   the user explicitly requests dark mode, or at most 1 deliberate shift (e.g.
   cover only).
3. **Fixed 1920×1080 Stage & 4:3 Safety**: Every slide lives in a fixed
   `1920×1080` `.deck-stage` scaled uniformly (`Math.min(vw/1920, vh/1080)`).
   **Always inline the complete** [viewport-base.css](./references/viewport-base.css)
   (which locks `flex-shrink: 0; min-width: 1920px; min-height: 1080px;` so
   4:3 projectors letterbox cleanly without flexbox compression). Never use
   responsive breakpoints to reflow slide layouts.
4. **Safe Visibility & Print Final-State Rules**: Switch slides strictly via
   `.active` (`visibility`, `opacity`, `pointer-events`)—never `display: none/block`.
   Only attach `view-transition-name` inside `.slide.active` to prevent Chromium
   duplicate-name errors. Ensure `@media print` reveals every `.step`,
   `.svg-flow`, and highlighted equation so vector PDF exports never drop content.
5. **Assertion-Evidence & Single-Line Chinese Titles**: Every content slide
   carries **one complete declarative conclusion sentence** (`44px` bold,
   Chinese ≤ 30 chars / English 8–14 words) with **zero orphan single-character
   line wraps**. Visual evidence dominates the slide; verbose talking points go
   into `data-notes` Speaker Notes.
6. **Stage-Scale Typography & Zero Hollow Dead-Space**:
   - Follow [DESIGN.md](./references/DESIGN.md): establish emphasis via **size
     scale (`30–64px` anchors, `20–22px` body, `1.48–1.88em` key equations) +
     weight + spotlight scale-up**, NOT rainbow text labels.
   - **Minimalism ≠ awkward hollow voids**: never stretch sparse content across
     a tall card with `justify-content: space-between` leaving huge empty chasms.
   - Override generic "anti-AI-slop" font bans: explicitly use Apple's
     `-apple-system / SF Pro / Inter / PingFang SC` stack. Strictly forbid
     purple gradients, emojis as UI icons (use clean SVG), thick colored left
     card borders, and redundant card nesting.
7. **Mandatory Dual QA Gate (Machine + Visual Eye-Check)**: Never deliver a deck
   without running [qa_audit.mjs](./scripts/qa_audit.mjs) (must reach 0 issues,
   0 console errors, 4:3 OK) **AND** inspecting the rendered PNG screenshots via
   `read_file` to catch orphan wraps, undersized formulas, hollow voids, or
   misaligned labels.

## Workflow

### Phase 0: Detect Scenario & Defaults

Identify the mode with minimal questions (ask only if ambiguous):

- **Mode A — Literature Review (组会文献分享)**: Input is a paper PDF, arXiv
  link, or reading notes.
- **Mode B — Research Progress (科研进度汇报)**: Input is experiment logs,
  plots, tables, or weekly notes.
- **Mode C — Refine Existing HTML**: Inspect existing file first; preserve
  verified mechanics while fixing visual/structural issues.

Defaults unless specified otherwise: **10–15 min talk → 12–16 slides**,
**Chinese declarative headlines + English technical terms**, **Unified Apple
Light Gallery theme**.

### Phase 1: Source Ingestion & Visual Asset Audit

Read [ACADEMIC_PATTERNS.md](./references/ACADEMIC_PATTERNS.md).

- **PDF Papers**: Read PDF pages/text directly (or leverage installed
  `paper-processing` skill / `PyMuPDF` when batch figure cropping is needed).
- **Asset Audit (Keep vs. Redraw vs. Re-simulate)**:
  - **Keep Original**: Microscopy, qualitative images, complex hardware photos
    (convert to compressed WebP before Base64 embedding).
  - **Redraw as Clean Vector SVG**: Architecture block diagrams, network
    topologies, timelines, simple charts.
  - **Exact Numerical Re-simulation (High-Value for Theory/Control/ML Papers)**:
    When a paper provides exact matrices/equations/parameters but its PDF plots
    are tiny or blurry, run a quick Python (`numpy`) script to compute exact
    curves/eigenvalues and render razor-sharp vector SVG plots or interactive
    visualizations.

### Phase 2: Assertion-Evidence Outline

Draft a concise slide-by-slide outline specifying for each slide:
1. Sentence Assertion Headline (≤ 30 Chinese chars, single-line punch).
2. Primary Visual Evidence + bottom-left source citation.
3. Motion Budget (**max 1 purposeful dynamic moment per slide**: SVG step-draw,
   KaTeX spotlight scale-up, rAF synchronized trajectory, or static).
4. Speaker Notes (`data-notes`) & optional Appendix Modal triggers (`[data-modal]`).

Confirm outline with the user if scope is ambiguous; proceed directly if the
user asked for one-shot generation.

### Phase 3: Build Single-File HTML & Pre-Bake Offline Math

Before writing code, read:
- [DESIGN.md](./references/DESIGN.md) — tokens, stage typography scale, Bento
  Grid & anti-hollow-whitespace rules.
- [viewport-base.css](./references/viewport-base.css) — copy verbatim into
  `<style>`.
- [MOTION_RECIPES.md](./references/MOTION_RECIPES.md) — KaTeX spotlight
  scale-up, SVG step-draw, rAF frame-locked trails, BroadcastChannel dual-screen
  sync, and Appendix Modals.

Implementation rules:
- For complex decks with computed SVG paths, write a clean generator script
  (e.g. `work/build_deck.py` using raw template strings `r'''...'''` + explicit
  token replacement, **never** Python f-strings containing LaTeX `{...}`).
- Mark every LaTeX formula with explicit `<span class="math-inline" data-tex="...">`
  or `<div class="math-block" data-tex="...">` (never rely on raw `$...$` regex
  scanning).
- Include an inline SVG `<link rel="icon" ...>` to prevent `/favicon.ico` 404
  console errors.
- Mark major layout regions with `data-qa-box="<name>"` and floating overlays
  with `data-qa-overlay="true"`.
- Pre-render all equations & inline 20 offline WOFF2 fonts (resolve `<skill-dir>`
  as the directory containing this `SKILL.md`):

```bash
node "<skill-dir>/scripts/prebake_katex.mjs" "<deck.html>"
```

### Phase 4: Final Quality & Craft Review Gate (终检环节)

Before delivery, every deck MUST pass **both** the automated script audit and
the 3-pillar visual & craft review below.

#### 4A. Automated Geometry & Craft Diagnostics

Run the headless Chrome audit (strictly bound to `127.0.0.1`, jailed to deck
directory, reuses local Chrome/Edge on macOS, Windows, and Linux):

```bash
node "<skill-dir>/scripts/qa_audit.mjs" "<deck.html>" "./work/qa"
```

Inspect `./work/qa/report.json` — verify `totalIssues === 0`, `consoleErrors` is
empty, `projector4x3.ok === true`, and review any `craftDiagnostics` warnings
(KaTeX font completeness, undersized/overflowing equations, zero-motion deck, or
tall-card hollow vertical gaps).

#### 4B. Mandatory 3-Pillar Visual & Craft Audit (逐页截图终检)

Open EVERY rendered screenshot `./work/qa/slide-XX.png` via `read_file` and
explicitly audit all three pillars:

1. **公式排版检查 (Equation Typography & Layout)**:
   - Check that every centerpiece/card equation is scaled generously for its
     container (`eq-xxl` / `eq-lg`, never tiny formulas floating in big boxes).
   - Verify KaTeX offline fonts rendered cleanly (tall matrix brackets,
     calligraphic `\mathcal`, norm bars `\| \cdot \|`, fractions/subscripts,
     zero clipping or overlap with adjacent CJK text).
   - If using `\htmlClass` spotlight scale-up, confirm enlarged terms do not
     collide with neighboring operators.
2. **合适动画效果检查 (Purposeful Motion & Dynamic Cohesion)**:
   - Verify the deck uses **appropriate, understanding-driven motion** where it
     adds real clarity (e.g., SVG `stroke-dashoffset` step-draw on
     architecture/network slides, KaTeX spotlight scale-up on key equations,
     interactive/rAF trajectories on mechanism slides) rather than feeling like
     a static screenshot deck.
   - Verify **dynamic cohesion**: moving markers/dots must animate their
     associated dashed trails/helper lines frame-by-frame (no static pre-drawn
     rails left behind), and keep ≤ 1 primary motion focus per slide.
   - Verify `@media print` and `.slide.instant` reveal complete final states.
3. **空白处分配合理性检查 (Whitespace & Visual Balance)**:
   - Eliminate awkward **hollow voids** (e.g., tall Bento/grid cards stretched
     with `justify-content: space-between` leaving huge empty middle gaps, or
     isolated buttons stranded at the bottom-left).
   - Eliminate **single-character orphan wraps** on Chinese headlines and card
     paragraphs (including stray trailing punctuation `。`).
   - Confirm balanced visual density across cards, margins, and figure-to-text
     ratios (calm breathing room, never sparse emptiness).

Fix every defect found in 4A/4B, re-run `prebake_katex.mjs` and `qa_audit.mjs`,
and re-inspect the fixed slide screenshots before proceeding.

### Phase 5: Vector PDF Export & Handoff

Optionally (or when requested) export a selectable-text, vector-SVG PDF archive:

```bash
node "<skill-dir>/scripts/export_vector_pdf.mjs" "<deck.html>" "<output.pdf>"
```

Verify exact PDF page count matches slide count (zero trailing blank pages).
Deliver clickable links to the HTML (and PDF), file size, slide count, keyboard
shortcuts (`→`/`Space` advance, `N` speaker notes, `M` overview), a brief
**3-pillar final review summary** (confirming equation typography, purposeful
motion, and whitespace balance), and the local dual-screen presenter command:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

(Main screen: `http://127.0.0.1:8080/<deck>.html`, Presenter console:
`http://127.0.0.1:8080/<deck>.html?presenter=1`.)

## Utility Scripts Reference

All scripts resolve bundled `katex` and `playwright-core` from this skill's own
`scripts/node_modules/` and reuse local Chrome/Chromium:

- `scripts/prebake_katex.mjs <deck.html>` — Idempotently pre-renders `data-tex`
  elements (`trust: true` for `\htmlClass`) and inlines WOFF2-only KaTeX fonts.
- `scripts/qa_audit.mjs <deck.html> [outDir]` — Audits 1920×1080 final-state
  overflow/collisions, headline wraps, 1024×768 (4:3) scaling, and saves PNGs.
- `scripts/export_vector_pdf.mjs <deck.html> <output.pdf>` — Resolves absolute
  paths upfront and exports full-background selectable-text vector PDF.

> **Security Guardrail**: Never expose unpublished research decks via automatic
> cloud deploy scripts or bind local preview servers to `0.0.0.0`.
