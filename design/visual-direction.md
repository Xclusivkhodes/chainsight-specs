# ChainSight — Visual Direction & Spatial UI Specification

> **Status:** Visual direction & labeled design comps complete.  
> **Preview status:** Lens Studio 5.25+ does not run on Linux, so none of the stills in `design/comps/` are Lens Studio preview captures. They are **labeled design comps** composited over a freely licensed outdoor bicycle drivetrain photograph to lock down typography, color, callout geometry, FOV spacing, and state choreography before scene assembly in Lens Studio on Windows/macOS.

---

## 1. Design Philosophy: Optical Mechanic's Sightline

ChainSight is worn outdoors by a commuter or delivery rider crouched beside a bicycle with grease on both hands. It is **not** a floating website, **not** a dashboard, and **not** sci-fi HUD chrome.

The visual language takes cues from precision optical instruments (rangefinder viewfinders, aviation collimated sights, and industrial calibration jigs):

- **Pure additive light on real metal.** Snap SPECS uses an additive optical waveguide where black (`#000000`) renders transparent. ChainSight never relies on dark card backgrounds, drop shadows, or opaque panels to hold text. Every element is luminous geometry and high-luminance typography that adds light cleanly over steel, chrome, grease, and sunlit pavement.
- **One part at a time.** Only the single mechanical sub-part for the current step is illuminated at 1:1 real-world scale. Previous and upcoming callouts stay hidden so the cassette, chain, and pulleys remain visually unobstructed.
- **World-anchored, never face-stuck.** All repair callouts and pinch targets lock to the rear hub's coordinate frame. Only the transient off-view gaze chevron tracks the inner FOV edge when the rider turns >25° away.
- **Forgiving hands-free ergonomics.** Every interactive target is oversized (7–12 cm), framed with crisp open corner ticks instead of glossy pills, and paired 1:1 with voice aliases (`"Scan"`, `"Next"`, `"Back"`, `"Why?"`, `"Start Over"`).

---

## 2. Typography

Type must stay legible at an **80 cm crouch distance** in daylight without dark backing cards.

| Role | Typeface | Weight | Real-World Cap Height (at 80 cm) | Angular Size | Rules |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Action Cue** | `Space Grotesk` (fallback: `Inter`, sans-serif) | SemiBold (600) | 2.0 – 2.2 cm | ~1.5° | Max 6 words, sentence case, tight tracking (`-0.01em`), high-luminance `#F8FAFC`. |
| **Pinch Target Label** | `Space Grotesk` | SemiBold (600) | 1.8 – 2.0 cm | ~1.35° | 1–2 words (`Next Step`, `Back`, `Why?`, `Scan Drivetrain`). |
| **Step Index & Spatial Tags** | `IBM Plex Mono` (fallback: `JetBrains Mono`, monospace) | Medium (500) | 1.4 – 1.6 cm | ~1.05° | Tabular figures strictly for step counter (`3 / 5`) and brief voice hint (`SAY "NEXT"`). Never decorative telemetry. |
| **On-Demand Technique Tip** | `Space Grotesk` | Medium (500) | 1.5 – 1.6 cm | ~1.1° | Single sentence (≤ 14 words), hidden by default, shown only when `Why?` is toggled on. |

**Legibility without dark cards:** Use bold/semibold strokes (never Light/Thin weights), generous letter apertures, and a tight optical waveguide bloom (2–4 px subtle emissive halo in the element's own hue) so strokes separate from bright spokes and concrete without faking opaque dark boxes.

---

## 3. Additive-Safe Color System

Every token matches `ADDITIVE_COLORS` in `Assets/Scripts/Core/RepairWorkflow.ts` and maintains relative luminance **L ≥ 0.60** (verified by unit tests in `tests/repair-workflow.test.ts`):

| Token | Hex | Relative Luminance | Functional Meaning | Used On |
| :--- | :--- | :--- | :--- | :--- |
| **Signal Amber** | `#FFB020` | `0.72` | Mechanical lock, clamp & attention return | Step 1 Quick-Release ring/arc, Step 4 Dropout alignment brackets, Off-View gaze chevron |
| **Electric Cyan** | `#38E8FF` | `0.77` | Tension, pull-back, fine adjustment & active focus | Step 2 Derailleur cage pull arrow, Step 5 Barrel adjuster halo, pinch-target aim/active highlight |
| **Route Emerald** | `#34D399` | `0.68` | Chain routing pathway & verified completion | Step 3 Jockey wheel S-curve + pulse chevrons, Completion confirmation check & message |
| **Optical Off-White** | `#F8FAFC` | `0.98` | Primary text, leader lines, resting target frames | Cue copy, step counter, resting button wireframes, registration ticks |

**Color discipline:** Maximum **1 accent hue + Off-White** visible in any active step. Never mix Amber, Cyan, and Emerald simultaneously on the drivetrain.

---

## 4. SPECS Field-of-View & Spatial Layout (at 80 cm)

- **Working posture:** Rider crouched beside drive-side rear wheel, eyes **~80 cm** from the rear axle hub, hub **~85 cm** above ground.
- **Usable SPECS FOV (37° × 32°) at 80 cm:** **55 cm wide × 38 cm tall**.
- **ChainSight Safe Comfort Envelope:** **48 cm wide × 36 cm tall**, centered on the rear axle `(0, 0, 0)`. Every active callout, cue tag, and pinch target stays strictly inside this envelope (verified by `tests/repair-workflow.test.ts`).

```text
+---------------------- 55 cm Usable SPECS FOV (37 deg) ----------------------+
|   +------------------ 48 cm Safe Comfort Envelope ------------------+       |
|   |                                                                 |       |
|   |       [ 3 / 5  Thread S-curve through both pulleys ]            |       |
|   |         ^  Compact Cue Tag (+10 cm above active part)           |       |
|   |         |  (max 24 cm W x 7 cm H)                               |       |
|   |         |                                  +----------------+   |       |
|   |    ( Cassette / Hub )                      |   Next Step    |   | 36 cm |
|   |      (0, 0) origin                         |   9 x 6 cm     |   | Safe  |
|   |            \                               +----------------+   | Height|
|   |             [ Active Part Callout ]        +------------+       |       |
|   |             (1:1 scale, 0-4 cm Z)          |    Back    |       |       |
|   |                                            |  7 x 5 cm  |       |       |
|   |                                            +------------+       |       |
|   |                                            +------------+       |       |
|   |                                            |    Why?    |       |       |
|   |                                            | 7 x 4.5 cm |       |       |
|   |                                            +------------+       |       |
|   |                                            (+18 cm X cluster)   |       |
|   +-----------------------------------------------------------------+       |
+-----------------------------------------------------------------------------+
```

- **Z-offset discipline:** Part callouts sit **+3 to +4 cm** toward the rider from the metal surface so geometry never Z-fights or clips into the derailleur cage or spokes.
- **Control Cluster (+18 cm X, 0 cm Y):** Placed cleanly to the right of the rear hub over open chainstay/ground space, never overlapping the cassette or pulleys, and within comfortable low-arm pinch reach.

---

## 5. Callout Anatomy

Every repair step uses the same disciplined 3-part anatomy:

1. **Part-Locked Luminous Graphic (1:1 real-world cm)**
   - **Step 1 — Quick-Release Lever (`#FFB020` Amber):** 7 cm diameter pulsing ring centered on the axle skewer (`-8 cm X, 0 cm Y`) + 90° open-sweep directional arc.
   - **Step 2 — Derailleur Cage (`#38E8FF` Cyan):** 11 cm curved pull-back vector arrow anchored at the lower cage pivot (`+4 cm X, -10 cm Y`) indicating clockwise spring release.
   - **Step 3 — Jockey Wheel S-Curve (`#34D399` Emerald):** 14 cm tall × 6 cm wide luminous S-curve (`+5 cm X, -9 cm Y`) threading over the upper guide pulley and under the lower tension pulley, paired with animated flow chevrons and subtle pulley-center registration rings.
   - **Step 4 — Wheel Dropouts & Skewer (`#FFB020` Amber):** Twin 6 cm × 4 cm L-brackets framing the axle dropout slot (`0 cm X, +2 cm Y`) + flush-close lever arc (`-8 cm X, 0 cm Y`).
   - **Step 5 — Barrel Adjuster (`#38E8FF` Cyan):** 5 cm diameter quarter-turn halo with opposing 90° tick stops around the cable entry point (`+9 cm X, -4 cm Y`).

2. **Compact Step Cue Tag (max 24 cm × 7 cm, +10 cm above active part)**
   - Left 3 px luminous vertical accent bar in the active step's color.
   - Tabular step index (`3 / 5`) in `IBM Plex Mono`.
   - 4–6 word imperative cue in `Space Grotesk` SemiBold `#F8FAFC`.
   - Thin 1.5 px leader hairline connecting down toward the part callout without crossing the active metal surface.
   - **No card box, no background fill, no body paragraph.**

3. **Control Cluster (+18 cm X from hub)**
   - Open wireframe targets with crisp 8 px corner registration ticks and subtle 10–14% additive inner wash on the primary action only:
     - **Next Step** (`9 cm × 6 cm`): Primary luminous border + active step hue accent; relabels to **Finish & Reset** on Step 5.
     - **Back** (`7 cm × 5 cm`, 8 cm below): Quiet 55% off-white wireframe; hidden on Step 1.
     - **Why?** (`7 cm × 4.5 cm`, 7 cm below): Toggle wireframe; illuminates in Cyan when expanded and auto-collapses on step change.

---

## 6. Interaction States & Design Comps

All 6 visual assets live in `design/comps/` and are explicitly labeled as **design comps** (not Lens Studio preview captures):

| File | State | What Shows |
| :--- | :--- | :--- |
| `design/comps/00-visual-system-sheet.png` | **Visual System Sheet** | Type scale, additive-safe palette with luminance values, 55×38 cm / 48×36 cm FOV envelope, all 5 step callout geometries, and Do/Don't optical rules. |
| `design/comps/01-awaiting-scan.png` | **1. Awaiting Scan** | Unobstructed drivetrain with subtle hub registration brackets and a single prominent **Scan Drivetrain** pinch target (12 × 7 cm) + `Say "Scan"` hint. Zero step clutter. |
| `design/comps/02-step-3-s-curve.png` | **2. Active Step (Step 3 Hero)** | Luminous emerald S-curve threading over the upper pulley and under the lower pulley, flow chevrons, compact `3 / 5` cue tag above, and right-side `Next Step` / `Back` / `Why?` cluster. |
| `design/comps/03-why-tip-expanded.png` | **3. Why? Tip Expanded** | Step 3 with `Why?` highlighted active and the concise 1-line technique note (`"Pass inside the metal cage tab; routing outside it causes constant grinding."`) cleanly anchored without covering the pulleys. |
| `design/comps/04-off-view-gaze-cue.png` | **4. Off-View Gaze Cue (>25°)** | Rider glancing away toward roadside pavement/tools; a single amber directional edge chevron appears at the inner safe margin (12 cm from center) with subtle acoustic chime rings pointing back to Step 3. |
| `design/comps/05-complete.png` | **5. Completion** | All part callouts cleared for an unobstructed check of the chain; emerald check ring + `"Chain aligned — spin pedals once"` (4 s display) + single **Start Over** pinch target. |

---

## 7. What to Avoid (Anti-AI-Slop Checklist)

- **No floating SaaS cards or modals.** Never draw dark rounded rectangles, glassmorphism blurs, or drop shadows — on an additive waveguide they either vanish or muddy the rider's sightline.
- **No multi-part clutter.** Never show all 5 step callouts or a 5-step vertical checklist at once.
- **No sci-fi HUD noise.** No spinning radar rings, fake telemetry readouts, corner FPS counters, scanlines, or decorative brackets that don't point to a real mechanical part.
- **No low-luminance colors.** Never use dark blue, deep purple, muted gray text, or thin 300-weight typography.
- **No head-locked UI.** Never pin the step cue or buttons to the wearer's face; only the transient off-view return chevron sits near the FOV edge.
