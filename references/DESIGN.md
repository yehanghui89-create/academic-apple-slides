# Apple Keynote Academic Design System

## Table of Contents
1. [Visual Polarity Policy](#1-visual-polarity-policy)
2. [Unified Light Gallery Tokens (Default)](#2-unified-light-gallery-tokens-default)
3. [Optional Unified Dark Keynote Tokens](#3-optional-unified-dark-keynote-tokens)
4. [Stage-Scale Typography Hierarchy](#4-stage-scale-typography-hierarchy)
5. [Apple Bento Grid & Anti-Hollow-Whitespace Rules](#5-apple-bento-grid--anti-hollow-whitespace-rules)
6. [Anti-AI-Slop Rules & Font Override](#6-anti-ai-slop-rules--font-override)

---

## 1. Visual Polarity Policy

- **Default: Unified Apple Light Gallery** across ALL slides (`#F5F5F7` canvas +
  `#FFFFFF` cards). Best for lit seminar rooms, classroom projectors, and
  seamless integration of white-background paper figures.
- **Strictly Forbidden**: Slide-by-slide dark/light alternation. Rapid polarity
  flips create harsh projector strobe and destroy Keynote calmness.
- **Dark Mode**: Use **Unified Dark Keynote** across the full deck only when
  explicitly requested by the user (or at most 1 deliberate shift such as a dark
  cover followed by all-light content slides).

---

## 2. Unified Light Gallery Tokens (Default)

```css
:root {
  /* Typography: Apple CJK/Latin harmonious sans + monospace */
  --font-display: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter Tight", "PingFang SC", "Noto Sans SC", "Helvetica Neue", sans-serif;
  --font-text:    -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "PingFang SC", "Noto Sans SC", "Helvetica Neue", sans-serif;
  --font-mono:    "SF Mono", ui-monospace, "JetBrains Mono", Menlo, Consolas, monospace;

  /* Cohesive Light Gallery Palette */
  --bg-canvas:     #F5F5F7;   /* Signature Apple cool porcelain gray */
  --surface:       #FFFFFF;   /* Floating studio card */
  --surface-inset: #F5F5F7;   /* Nested equation/spec box inside white card */
  --surface-tint:  rgba(0, 113, 227, 0.065);
  --ink-primary:   #1D1D1F;   /* Photographic near-black (never raw #000 text) */
  --ink-secondary: #424245;
  --ink-muted:     #6E6E73;
  --border-card:   #D8D8DF;
  --shadow-card:   0 1px 2px rgba(0, 0, 0, 0.03), 0 8px 24px rgba(0, 0, 0, 0.025);

  /* Restrained Single Primary Accent + WCAG-Readable Light Semantics */
  --accent:        #0071E3;   /* Action Blue */
  --semantic-pos:  #1E8E3E;   /* Deep Emerald (higher contrast than #34C759 on white) */
  --semantic-neg:  #D70015;   /* Crisp Crimson */
  --semantic-warn: #B25000;   /* Deep Amber (readable on white) */

  /* Geometry */
  --bento-gap:     20px;
  --bento-radius:  24px;
  --bento-padding: 32px;

  /* Easing */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out:   cubic-bezier(0.42, 0, 0.58, 1);
}
```

---

## 3. Optional Unified Dark Keynote Tokens

Use only if the user explicitly requests dark mode:

```css
:root {
  --bg-canvas:     #000000;
  --surface:       #1C1C1E;
  --surface-inset: #272729;
  --ink-primary:   #F5F5F7;
  --ink-secondary: #D1D1D6;
  --ink-muted:     #86868B;
  --border-card:   rgba(255, 255, 255, 0.12);
  --accent:        #2997FF;
  --semantic-pos:  #34C759;
  --semantic-neg:  #FF453A;
  --semantic-warn: #FF9F0A;
}
```

> If a dark deck must display a white-background raster paper figure, either
> frame it inside a rounded soft-light card (`#F2F2F7`) or apply gentle dimming
> (`filter: brightness(0.95)`) to prevent harsh white glare.

---

## 4. Stage-Scale Typography Hierarchy

**Core Principle**: Drive visual hierarchy through **dramatic size contrast,
weight, and spotlight scale-up** first — NOT by coloring every label a different
hue. Keep eyebrows quiet neutral gray (`--ink-muted`) so big bold dark anchors
command attention from 6+ meters away.

| Role | Size | Weight | Tracking / Notes |
| --- | --- | --- | --- |
| Cover Hero Title | `64–68px` | `700` | `letter-spacing: -0.032em; line-height: 1.12` |
| Slide Assertion Headline | `42–44px` | `700` | Single-line Chinese **≤ 30 chars**; **zero orphan 1-char wraps** |
| Sculptural Metric / Keyword Anchor | `48–64px` | `700` | Used in 1×1 Bento cells or hero readouts (`g = 10`, `零重配置`) |
| Card Focal Heading | `28–36px` | `700` | Instant 0.5-second scannability (`公共高增益 g ≥ g*`) |
| Stage Body Copy | `20–21px` | `400/600` | `line-height: 1.58`; bold lead-in phrase + calm explanation |
| Hero Equation (`.eq-xxl`) | `1.88em` | KaTeX | Main centerpiece equations (Slide 4/5 hero boxes) |
| Large Card Equation (`.eq-lg`) | `1.48em` | KaTeX | Subspace / secondary equations inside spacious cards |
| Standard Block Equation (`.eq-md`) | `1.28em` | KaTeX | Compact equations inside dense multi-row cards |
| Footer / Citation | `15px` | `400` | Bottom-left academic citation + bottom-right monospace `04 / 12` |

---

## 5. Apple Bento Grid & Anti-Hollow-Whitespace Rules

- Use explicit `grid-template-areas` (never `grid-auto-flow: dense`).
- Mix at least 2 cell sizes (e.g., one `2×2` hero + `2×1` wide + two `1×1`
  metric cells). **Cell area must match information weight.**
- Unified outer radius `24px`, gap `20px`, card padding `28–34px`; nested inset
  boxes use concentric radius `14–18px` (`inner = max(8px, outer - gap)`).
- **1×1 small cells**: Only one big metric/keyword anchor (`48–54px`) + 1 short
  supporting sentence. Never cram paragraphs.
- **Anti-Hollow-Whitespace Rule (CRITICAL)**:
  - **Minimalism ≠ hollow dead-space.** Never put 3 short lines at the top and a
    tiny footer at the bottom of a tall `2×2` card with `justify-content: space-between`
    leaving a 250px+ blank chasm in the middle.
  - Fix tall cards by either: (a) giving internal tiered items `flex: 1` so they
    fill vertically with generous balanced padding, (b) placing a high-value
    structured visual/3-step blueprint in the middle, or (c) moving standalone
    buttons (like Appendix Modal triggers) into the card header row rather than
    stranding them alone at the bottom.

---

## 6. Anti-AI-Slop Rules & Font Override

- **Explicit Font Override**: Generic web-design skills often ban `Inter` and
  system fonts. For Apple Keynote academic slides, **explicitly use** Apple's
  neutral sans-serif stack (`-apple-system`, `SF Pro Display/Text`, `Inter`,
  `PingFang SC`, `Noto Sans SC`). Note: `SF Pro SC` is not installed locally on
  macOS offline, so always ensure `-apple-system` and `PingFang SC` are in the
  stack and tune sizing from actual rendered screenshots.
- **Strictly Forbidden**:
  - Purple/indigo gradients on white backgrounds;
  - Emojis (`🚀`, `🎯`, `🔥`) used as UI icons — always draw minimal inline SVG;
  - Highlighting one random word in a headline with a bright accent color;
  - Thick colored left or top accent stripes (`border-left: 4px solid ...`) on
    rounded cards;
  - All-caps decorative eyebrow badges (`KEY INSIGHT`, `METHODOLOGY`) everywhere;
  - Wrapping every sub-item in redundant nested shadows/borders;
  - Overusing glassmorphism (`backdrop-filter`) — reserve frosted glass strictly
    for floating HUD, Speaker Notes drawer, and Modals.
