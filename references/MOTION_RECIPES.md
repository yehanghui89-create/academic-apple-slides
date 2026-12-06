# Academic Motion Recipes & Presenter Infrastructure

## Table of Contents
1. [Motion Scarcity Rule](#1-motion-scarcity-rule)
2. [Recipe 1: KaTeX Spotlight Highlight + Scale-Up](#2-recipe-1-katex-spotlight-highlight--scale-up)
3. [Recipe 2: Inline SVG Step-Draw](#3-recipe-2-inline-svg-step-draw)
4. [Recipe 3: Frame-Locked rAF Trajectory Animation](#4-recipe-3-frame-locked-raf-trajectory-animation)
5. [Recipe 4: Safe View Transitions API (Magic Move)](#5-recipe-4-safe-view-transitions-api-magic-move)
6. [Dual-Screen Presenter Sync (BroadcastChannel)](#6-dual-screen-presenter-sync-broadcastchannel)

---

## 1. Motion Scarcity Rule

- **At most 1 purposeful motion moment per slide** (explain state change, guide
  derivation, or reveal causal flow). Never scatter decorative entrance bounces
  across every box.
- Animate GPU-composited properties (`transform`, `opacity`) or SVG stroke/coord
  attributes; avoid animating `width`, `height`, or `margin`.
- Always honor `@media (prefers-reduced-motion: reduce)` and provide an instant
  mode (`.slide.instant`) for Playwright QA and `?print=1` PDF export.

---

## 2. Recipe 1: KaTeX Spotlight Highlight + Scale-Up

Use `\htmlClass{eq-term eq-t1}{...}` inside `data-tex` (enabled via
`trust: true` in `prebake_katex.mjs`). Combine color highlight with smooth
scale-up (`scale(1.09)`) + soft spotlight halo, paired with focus-lifted
explanation cards below:

```css
.eq-stage .eq-term {
  display: inline-block;
  padding: 6px 14px;
  margin: 0 4px;
  border-radius: 16px;
  transform-origin: center center;
  transition: transform 0.48s var(--ease-out-expo),
              opacity 0.42s var(--ease-out-expo),
              background-color 0.42s var(--ease-out-expo),
              color 0.42s var(--ease-out-expo),
              box-shadow 0.42s var(--ease-out-expo);
}
.eq-stage[data-focus="1"] .eq-term,
.eq-stage[data-focus="2"] .eq-term {
  opacity: 0.22;
  transform: scale(0.95);
}
.eq-stage[data-focus="1"] .eq-t1 {
  opacity: 1;
  color: var(--accent);
  background-color: rgba(0, 113, 227, 0.09);
  box-shadow: 0 0 0 1.5px rgba(0, 113, 227, 0.25);
  transform: scale(1.09);
}
.eq-stage[data-focus="2"] .eq-t2 {
  opacity: 1;
  color: var(--semantic-pos);
  background-color: rgba(30, 142, 62, 0.09);
  box-shadow: 0 0 0 1.5px rgba(30, 142, 62, 0.26);
  transform: scale(1.09);
}
.focus-card {
  transition: transform 0.48s var(--ease-out-expo), opacity 0.42s var(--ease-out-expo),
              border-color 0.35s, box-shadow 0.35s;
}
.focus-card.is-focused { transform: translateY(-6px) scale(1.028); opacity: 1; z-index: 3; }
.focus-card.is-receded { transform: scale(0.975); opacity: 0.46; }
```

> Add `\;` spacing around `\htmlClass` blocks in LaTeX so `scale(1.09)` never
> clips neighboring operators.

---

## 3. Recipe 2: Inline SVG Step-Draw

Declare `pathLength="1"` on every animated SVG `<path class="svg-flow">`:

```css
.step {
  opacity: 0;
  transform: translateY(14px);
  transition: opacity 0.55s var(--ease-out-expo), transform 0.55s var(--ease-out-expo);
}
.step.step-visible { opacity: 1; transform: translateY(0); }

.svg-flow {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  transition: stroke-dashoffset 0.85s var(--ease-out-expo);
}
.step-visible .svg-flow, .svg-flow.step-visible { stroke-dashoffset: 0; }
```

> Never forget `.slide.instant .step, .slide.instant .svg-flow { transition: none !important; }`
> so `qa_audit.mjs` captures fully drawn paths instead of mid-transition fragments.

---

## 4. Recipe 3: Frame-Locked rAF Trajectory Animation

**Critical Lesson**: When moving dots/markers along a plot (e.g. poles moving
with gain `$g$`), **never** leave static dashed helper lines pre-drawn across the
full path — it breaks visual polish. Instead, drive BOTH the dot (`cx, cy`) and
its dashed trail endpoint (`x2, y2`) inside the same `requestAnimationFrame`
loop with `easeOutExpo`:

```js
function easeOutExpo(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }
// 1. Deterministically sort multi-point targets (e.g. eigenvalues) across states
//    so paired trajectories move monotonically without crossing each other.
// 2. Support `instant = true` for QA screenshots and `?print=1` PDF export.
// 3. Hide zero-length trails (`opacity = 0` when |x - x0| < 1.5px).
```

---

## 5. Recipe 4: Safe View Transitions API (Magic Move)

Because slides switch via `visibility: hidden` (not `display: none`), Chromium
detects duplicate `view-transition-name` values on hidden slides and aborts the
transition. **Fix**: scope `view-transition-name` strictly to `.slide.active`:

```css
.slide.active [data-vt="hero-block"] { view-transition-name: hero-block; }
::view-transition-group(hero-block) {
  animation-duration: 0.55s;
  animation-timing-function: cubic-bezier(0.42, 0, 0.58, 1);
}
```

---

## 6. Dual-Screen Presenter Sync (BroadcastChannel)

- Create a deck-unique channel: `new BroadcastChannel('deck-<slug>')`.
- Broadcast `{ type: 'sync', slide, step }` on navigation; listen and call
  `goTo(ev.data.slide, { step: ev.data.step, silent: true, instant: true })`.
- Expose `window.__deckGoTo = goTo` so `qa_audit.mjs` can deterministically jump
  to any slide with `{ revealAll: true, instant: true }`.
- Note: `BroadcastChannel` requires same-origin HTTP (`127.0.0.1`), not `file://`;
  always keep the `N` key inline notes drawer as single-screen offline fallback.
