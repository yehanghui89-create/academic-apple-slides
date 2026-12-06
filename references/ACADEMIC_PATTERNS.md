# Academic Narrative Patterns & Asset Audit Guide

## Table of Contents
1. [Assertion-Evidence Discipline](#1-assertion-evidence-discipline)
2. [Mode A: Literature Review Blueprint (组会文献分享)](#2-mode-a-literature-review-blueprint-组会文献分享)
3. [Mode B: Research Progress Blueprint (科研进度汇报)](#3-mode-b-research-progress-blueprint-科研进度汇报)
4. [Visual Asset Audit & Re-Simulation Decision Tree](#4-visual-asset-audit--re-simulation-decision-tree)
5. [Appendix Modals & Speaker Notes Strategy](#5-appendix-modals--speaker-notes-strategy)

---

## 1. Assertion-Evidence Discipline

Every content slide must pass three tests before HTML generation:

1. **Sentence Assertion Headline**: Replace topic labels ("方法介绍", "实验结果",
   "消融实验") with a **single complete declarative conclusion** stating the
   slide's core takeaway.
   - Chinese target: **18–30 characters**, strictly fitting **1 clean line** at
     `44px` (`max-width: 1500px`) with zero orphan 1-char wrap.
   - English target: **8–14 words**, ≤ 2 lines.
2. **Visual Evidence Body**: The slide body presents visual proof (comparison
   table, architecture SVG, stepped equation, interactive mechanism, simulation
   plot, or Bento synthesis) rather than bullet-point walls.
3. **Academic Traceability**: Every slide citing another paper's table, theorem,
   or figure includes a quiet bottom-left citation (`Author et al., Venue/arXiv,
   Section/Eq./Table`).

Recommended pacing: **10–15 min talk → 12–16 slides** (never exceed 2 slides/min).

---

## 2. Mode A: Literature Review Blueprint (组会文献分享)

Recommended 12-slide arc (all unified Apple Light Gallery):

| Slide | Role | Recommended Component & Motion |
| --- | --- | --- |
| 01 | **Cover** | Title (CN + EN), authors & affiliations, minimalist geometric domain visual motif |
| 02 | **Problem & Literature Gap** | Clean editorial comparison table (from paper's Table 1) + 3 sculptural pain-point anchors |
| 03 | **Problem Formulation / Setup** | Step-animated inline SVG system/network diagram (`stroke-dashoffset`) + crisp assumption cards |
| 04 | **Core Insight / Breakthrough** | Monumental centerpiece equation/architecture (`eq-xxl`) + 2-column structural decomposition + Appendix Modal |
| 05 | **Method Deep-Dive (Equation / Module)** | Hero KaTeX equation with **Spotlight + Scale-Up** (`\htmlClass` + focus-lifted explanation cards) |
| 06 | **Mechanism Intuition (Interactive)** | Interactive parameter/eigenvalue/ablation visualization (e.g. s-plane pole movement with frame-locked trails) |
| 07 | **Theoretical Guarantees / Extensions** | Asymmetric Apple Bento Grid (`2×2` theorem ladder + `2×1` extension + two `1×1` hero takeaways) + Appendix Modal |
| 08 | **Secondary Regime / Counterpart** | Dual-timescale / pipeline SVG timeline + quantitative threshold bar chart |
| 09 | **Unified Symmetry / Comparison** | Side-by-side Apple spec comparison cards (big focal lever at top of each card) |
| 10 | **Experimental Validation I** | Topology/setup left + high-precision vector SVG performance curve right (with crisp callout badge) |
| 11 | **Experimental Validation II / Robustness** | Dual side-by-side vector SVG plots (clean vs. noisy / baseline vs. ours) + concise takeaway strip |
| 12 | **Critical Thinking & Group Takeaways** | Bento Grid: `2×2` hero (with 3-step method blueprint) + 2 candid limitations + 3 concrete group follow-up directions |

---

## 3. Mode B: Research Progress Blueprint (科研进度汇报)

Recommended 10–14 slide arc for weekly/milestone lab meetings:

1. **Cover**: Stage theme, date, presenter, current milestone tag.
2. **Milestone Scorecard (Bento Grid)**: Last meeting's TODO completion status
   (`已完成 / 进行中 / 卡点`), key metric deltas in `1×1` anchor cells.
3. **Core Bottleneck / Hypothesis**: Clear declarative statement of the primary
   technical challenge investigated this cycle.
4. **Method Iteration (Baseline vs. Ours)**: Side-by-side architecture diff or
   step-animated SVG showing exactly what changed in the pipeline/loss/algorithm.
5. **Key Experimental Results**: Primary quantitative curves or tables (vector
   SVG or crisp editorial table) with explicit baseline deltas.
6. **Ablation & Error Analysis**: Isolate which change drove the gain; show
   failure cases or diagnostic plots.
7. **Negative Results & Root-Cause Postmortem**: Honest summary of dead ends
   tried and why they failed (saves advisor/team time).
8. **Next-Week Plan & Open Questions for Discussion**: Concrete prioritized next
   steps + 2–3 focused decision questions for advisor feedback.

---

## 4. Visual Asset Audit & Re-Simulation Decision Tree

Before embedding any figure, classify every visual asset:

1. **Original Raster Keep** (microscopy, medical scans, qualitative vision
   outputs, complex photos):
   - Crop cleanly, resize to exact stage display resolution (avoid 4K raw PNGs),
     convert to compressed WebP (`quality ~82`) before Base64 embedding so total
     HTML stays well below **2.5 MB**.
2. **Inline Vector SVG Redraw** (block diagrams, graphs, timelines, simple bar
   charts):
   - Always prefer crisp inline SVG over blurry PDF screenshots; inherits page
     typography and exports losslessly to vector PDF.
3. **Exact Numerical Re-Simulation (Strongly Recommended for Math / Control /
   Signal / ML Theory Papers)**:
   - When the paper publishes exact matrices, ODEs/difference equations, or
     tabular data, write a compact Python (`numpy`) script into `work/` to
     compute exact trajectories/spectra, save `work/sim_data.json`, and generate
     crisp inline SVG curves and interactive sliders/steppers.
   - Always note in the slide citation: `基于 <Author et al.> §X 精确参数数值重绘`.

---

## 5. Appendix Modals & Speaker Notes Strategy

- **Keep Main Canvas Clean**: Push dense proofs, full similarity transform
  matrices, gain lower-bound formulas, and full hyperparameter tables into
  click-triggered **Appendix Modals** (`[data-modal="modal-id"]`) anchored in
  the card header or formula caption row.
- **Speaker Notes (`data-notes`)**: Write natural, conversational 3–5 sentence
  spoken scripts on every `<section class="slide" data-notes="...">` covering
  transitions, intuition, and verbal emphasis that intentionally stay off the
  slide canvas.
