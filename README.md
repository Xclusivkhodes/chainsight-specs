# ChainSight — Hands-Free AR Bicycle Repair Coach for SPECS

Built for **Learn AR with SPECS (Round 3)** on Devpost (`https://learn-specs.devpost.com/`).

## The Problem & Who It's For
Everyday bicycle commuters, students, and delivery riders frequently deal with a dropped chain or rear flat tire mid-ride. The moment you touch the rear derailleur or chain, both hands are coated in black chain grease—making it miserable to hold a phone, wipe oil off your fingers to scrub a YouTube tutorial, and mentally translate a generic bike on a screen onto your own upside-down drivetrain.

## What Makes ChainSight Stand Out
Instead of floating a wall of text in front of your face, **ChainSight** puts real-scale luminous callouts **directly on the single bicycle part you need to touch right now**:
- **Shares your view:** Locks onto the rear drivetrain (using an explicit **"Scan Drivetrain"** stand-in button in Lens Studio Preview).
- **Draws in the world:** Real-scale additive-safe overlays anchored to the quick-release lever, derailleur cage, an animated **S-curve chain routing path** threading through both jockey wheels, wheel dropouts, and barrel adjuster—all sized to fit cleanly inside SPECS' 37° × 32° FOV at an 80 cm crouch distance.
- **Leaves your body free:** Just two forgiving pinch targets (**Next Step**, **Back**) plus an on-demand **Why?** technique tip toggle floating beside the rear hub, paired with voice aliases and an off-view directional chevron + chime if you look away to grab a tool.

## Honest Build & Preview Status
- **Completed & verified on Linux:**
  - Installed the official Devpost Learn skill pack (`npx skills add challengepost/learn-specs --all -y`).
  - Authored the complete SPECS design brief in `devpost/design-brief.md` following `plan-lens` AR ergonomics, additive display rules, and preview limits, plus `devpost/clad-build-prompt.md` and a 90-second `devpost/demo-video-script.md`.
  - Authored `ChainSight.esproj`, pure TypeScript workflow/FOV/gaze/S-curve logic (`Assets/Scripts/Core/RepairWorkflow.ts`), real Lens Studio 5.x SIK `@component` scripts (`ChainSightController.ts`, `GazeAttentionCue.ts`, `ChainPathPulse.ts`), and structured LEAF test scenarios (`leaf-scenarios/chainsight.leaf.json`).
  - Verified with strict TypeScript type-checking (`npm run typecheck`) and 9/9 automated unit tests (`npm test`).
- **Blocked on Linux (requires Windows 11 or macOS 12+):**
  - **Lens Studio 5.25+ does not have a Linux build**, so Lens Studio Interactive Preview, CLAD via Lens Studio MCP, LEAF execution in preview, and the <2-minute YouTube preview recording **have not been run yet**. No preview screenshots or videos have been faked.
  - Follow `devpost/clad-build-prompt.md` on Windows 11 or macOS 12+ to open `ChainSight.esproj` in Lens Studio 5.25+, let CLAD assemble the 3D virtual rear-wheel stand and wire the scene, run LEAF tests, and record the YouTube demo video.

## Repo Layout
```
ChainSight.esproj                      Lens Studio 5.25 SPECS project file
devpost/
  design-brief.md                      Full plan-lens AR design brief for CLAD
  clad-build-prompt.md                 Step-by-step Windows/macOS CLAD & preview runbook
  demo-video-script.md                 90-second (<2 min) YouTube demo script
Assets/Scripts/
  Core/RepairWorkflow.ts               Pure TS state machine, FOV & additive color tokens, gaze math, S-curve
  Components/ChainSightController.ts   Lens Studio 5.x SIK Interactable @component controller
  Components/GazeAttentionCue.ts       Off-view >25 deg edge chevron + cooldown-gated chime @component
  Components/ChainPathPulse.ts         Animated S-curve chain routing chevron @component
leaf-scenarios/chainsight.leaf.json    LEAF test scenarios mapped 1-to-1 to the 6 done criteria
tests/repair-workflow.test.ts          Automated unit tests for logic, ergonomics, and gaze math
dev-types/LensStudio.d.ts              Ambient TS types for offline static type-checking
```

## Local Verification
```bash
npm install
npm run check
```

## License
MIT (see `LICENSE`).
