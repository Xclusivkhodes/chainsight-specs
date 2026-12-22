---
status: ready-for-clad
---

# Design brief: ChainSight

## The one spatial moment
You crouch beside your bicycle after a dropped chain or rear flat with both hands coated in black chain grease. Looking directly at the rear derailleur and cassette, a luminous S-curve routing line glows right through the upper and lower jockey wheels showing the exact path to thread the chain, while a single large pinch button floating beside the hub advances you to the next repair step without ever touching your phone.

## Why it belongs on glasses
- Uses: shares your view, draws in the world, leaves your body free.
- Why it's better than the phone or laptop version: During a roadside chain drop or rear wheel swap, both hands are holding a greasy chain, pulling the derailleur cage, or turning a tire lever. Prop-up YouTube tutorials force you to drop parts, wipe oil off your fingers to scrub a video, and mentally translate a generic bike on a screen onto your own upside-down drivetrain. On SPECS, the exact part you need to touch glows at real scale right on the bike while your hands stay on the repair.

## Product or overlay
- Type: overlay (responds to a real bicycle rear drivetrain and wheel hub).
- What the real version would sense: The rear cassette, upper and lower derailleur jockey wheels, quick-release skewer lever, rear wheel dropouts, and barrel adjuster on the rider's bicycle.
- Stand-in for the preview: A real-scale virtual rear-wheel and derailleur repair stand placed at workbench/crouch height (85 cm off the floor, 80 cm in front of the user), paired with a prominent **"Scan Drivetrain"** pinch button (stand-in for live camera recognition). Pinching **"Scan Drivetrain"** locks the spatial coordinate frame onto the virtual rear hub and begins Step 1. Everything after detection—spatial callouts anchored to parts, animated S-curve chain routing, step progression, technique tips, and off-view gaze chimes—runs for real.

## Where things live
- Where the user is looking during the main task: Slightly downward at the rear wheel hub and derailleur assembly, ~80 cm away and ~85 cm above the floor (comfortable crouched roadside or repair-stand posture). At 80 cm away, SPECS' usable 37° × 32° field of view spans roughly 38 cm tall × 55 cm wide; every active element fits well inside a 36 cm × 48 cm envelope centered on the rear axle so nothing sits at the edges or behind the user.
- Virtual Rear Drivetrain Stand (preview stand-in): Anchored in world space 80 cm ahead of the user's start position, hub centered at 85 cm height, rear wheel & derailleur assembly spanning 42 cm wide × 36 cm tall at 1:1 real-world scale.
- Active Part Spatial Callout (1 shown at a time): Anchored directly on the exact sub-part for the current step (0–4 cm offset toward the user so it never clips into metal):
  - Step 1 (Quick-Release Lever): Pulsing amber ring (7 cm diameter) + open-direction arc on the rear axle lever (-8 cm X, 0 cm Y relative to hub).
  - Step 2 (Derailleur Cage): Luminous cyan pull-back arrow (11 cm long) anchored to the lower cage pivot (+4 cm X, -10 cm Y relative to hub).
  - Step 3 (Jockey Wheel S-Curve): Animated glowing emerald S-path (14 cm tall × 6 cm wide) threading over the upper pulley and under the lower pulley (+5 cm X, -9 cm Y relative to hub), plus a clear directional chevron pulse.
  - Step 4 (Wheel Dropouts & Skewer): Twin alignment brackets (6 cm × 4 cm) on the axle slot (0 cm X, +2 cm Y) + close-flush arc on the lever (-8 cm X, 0 cm Y).
  - Step 5 (Barrel Adjuster): Quarter-turn clockwise/counter-clockwise halo (5 cm diameter) on the cable entry point (+9 cm X, -4 cm Y relative to hub).
- Compact Step Cue Tag: Floats 10 cm above the active part (max 24 cm wide × 7 cm tall, distance ~80 cm). Shows only the step number ("3 / 5") and a 4–6 word action cue (e.g., "Thread S-curve through both pulleys") in crisp light off-white (`#F8FAFC`) with a luminous accent bar—no dark/black card fill relied on for readability.
- Control Cluster (2 forgiving pinch targets + 1 optional Tip toggle): Anchored 18 cm to the right of the rear hub at hub height (+18 cm X, 0 cm Y, 80 cm distance), comfortably within low-arm reach:
  - **Next Step** button: 9 cm × 6 cm target (primary emerald/cyan highlight on hover/aim).
  - **Back** button: 7 cm × 5 cm target, placed 8 cm below Next Step.
  - **Why?** (Technique Tip) toggle: 7 cm × 4.5 cm target, placed 7 cm below Back; reveals a single 1-line technique note (e.g., "Misrouting outside the tab causes grinding") only when pinched, and auto-hides on step change.
- Off-View Gaze Chevron: Appears near the inner safe edge (12 cm from center at 80 cm depth) only when the user turns >25° away from the active part, pointing back toward the active component with a soft spatial chime.

## Hands and input
- Start / Scan (preview stand-in): Pinch on the **"Scan Drivetrain"** button (12 cm × 7 cm) hovering beside the virtual bike stand.
- Advance step: Pinch on the **"Next Step"** button (9 cm × 6 cm); becomes **"Finish & Reset"** on Step 5.
- Previous step: Pinch on the **"Back"** button (7 cm × 5 cm).
- Toggle technique tip: Pinch on the **"Why?"** button (7 cm × 4.5 cm) to expand or collapse a 1-sentence coaching explanation.
- Targets are big and highlight brightly when aimed at (additive-safe luminance boost + subtle scale-up).
- Voice (optional) and the button that does the same job: Voice phrases `"next"` / `"done"`, `"back"`, `"tip"`, and `"scan"` map 1-to-1 to the **"Next Step"**, **"Back"**, **"Why?"**, and **"Scan Drivetrain"** SIK pinch buttons so the entire workflow is 100% operable in Lens Studio Interactive Preview with a mouse even if voice is unavailable.

## When things show
- **"Scan Drivetrain"** button: Shows on launch beside the virtual bike stand; hides immediately once pinched and the drivetrain anchor locks.
- Active Part Spatial Callout & Compact Step Cue Tag: Show only for the single active step; previous and upcoming part callouts stay hidden so the drivetrain is never cluttered.
- Technique Tip line: Hidden by default; shows only when the user pinches **"Why?"**, and automatically collapses when moving to the next or previous step.
- Completion Confirmation ("Chain aligned — spin pedals once"): Shows for 4 seconds after Step 5 is completed along with a **"Start Over"** pinch target, then clears the part overlays so the rider has an unobstructed view of the bike.
- If something needs attention out of view: When the wearer turns their head more than 25° away from the active part (for example, reaching for a tire lever on the ground), a soft single chime plays (rate-limited to once every 4 seconds) and a small luminous directional chevron points back toward the active component; both disappear as soon as the part re-enters view.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. **Launch & preview stand-in:** On start, the real-scale virtual rear-wheel/derailleur stand appears 80 cm in front of the user at ~85 cm height with a clearly visible **"Scan Drivetrain"** button and zero cluttered step overlays.
2. **Anchor lock & Step 1:** Pinching **"Scan Drivetrain"** hides the scan button, locks onto the drivetrain, and shows only Step 1's pulsing amber quick-release ring on the axle lever plus the short cue tag ("1 / 5 · Open quick-release lever").
3. **Full 5-step progression & back navigation:** Pinching **"Next Step"** advances cleanly from Step 1 through Step 5, swapping the spatial callout to the exact matching bike part each time (especially Step 3's animated glowing S-curve through the upper and lower jockey wheels), and **"Back"** returns to the previous step cleanly.
4. **On-demand technique tip:** Pinching **"Why?"** reveals the current step's 1-line technique explanation, pinching again hides it, and advancing to the next step automatically hides the tip so the view stays clean.
5. **Off-view gaze guidance:** Turning the preview camera more than 25° away from the active part reveals a directional edge chevron pointing back toward the part and triggers a soft chime; looking back at the drivetrain hides the chevron immediately.
6. **Completion & reset:** Completing Step 5 displays the brief completion confirmation ("Chain aligned — spin pedals once") and a **"Start Over"** pinch button that cleanly resets the Lens to the Scan state.

## Out of scope
- Live camera computer vision / SnapML object detection on real bicycles (replaced by the explicit **"Scan Drivetrain"** preview stand-in).
- Full bicycle diagnostics (hydraulic disc bleeding, bottom-bracket removal, wheel truing) — this version focuses strictly on the #1 roadside hands-busy repair: rear wheel removal, chain S-curve re-routing, and barrel-adjuster indexing.
- Multi-user Connected Lenses, persistent cross-session spatial anchors, or external web API calls.
- Any recording, identification, or tracking of people.

## Risks and open questions
- **Real-world drivetrain alignment (feel unproven):** On real SPECS glasses, anchoring a 5 cm barrel-adjuster ring accurately onto different derailleur brands (Shimano, SRAM, MicroSHIFT) will require a lightweight SnapML keypoint detector or manual 2-point pinch calibration.
- **Outdoor sunlight legibility (feel unproven):** Additive waveguides lose contrast in direct midday sun; high-luminance amber (`#FFB020`), cyan (`#38E8FF`), and emerald (`#34D399`) strokes are chosen to maximize visibility, but outdoor readability can only be confirmed on hardware.
- **Greasy-hand pinch tracking (feel unproven):** Whether dark oil on fingers affects optical hand tracking on SPECS hardware can only be verified on real glasses (which is why voice aliases are paired with every button).

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build the virtual rear-wheel & derailleur repair stand and the **"Scan Drivetrain"** stand-in button exactly as described above, and keep it obvious in the scene.
- Reuse and wire the existing TypeScript modules already in `Assets/Scripts/` (`Core/RepairWorkflow.ts`, `Components/ChainSightController.ts`, `Components/GazeAttentionCue.ts`, `Components/ChainPathPulse.ts`) rather than duplicating state logic.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task (within 36 cm × 48 cm at 80 cm distance).
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light (`#F8FAFC`) and spatial overlays high-luminance amber (`#FFB020`), cyan (`#38E8FF`), and emerald (`#34D399`).
- Get the basic flow working first, then add detail.
- Write and run LEAF scenarios for each of the 6 done criteria (starting from `leaf-scenarios/chainsight.leaf.json`), run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 2 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
