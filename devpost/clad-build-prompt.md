# CLAD Build & Preview Runbook (Windows 11 / macOS 12+)

> **Why this runbook exists:** Lens Studio 5.25+ only runs on Windows 11 or macOS 12+ (there is no Linux build). All planning (`devpost/design-brief.md`), core TypeScript state/geometry logic (`Assets/Scripts/Core/RepairWorkflow.ts`), Lens Studio SIK `@component` scripts, and unit tests were built and verified on Linux. Complete the final CLAD scene assembly, Interactive Preview verification, LEAF test run, and <2-minute YouTube recording on Windows 11 (`Xclusivs-Ting`).

## Step-by-step on Windows 11

1. **Install Lens Studio 5.25+** from [ar.snap.com/download](https://ar.snap.com/download) (fallback: 5.23.2 if developer sign-in fails).
2. **Clone this repo** into `C:\Users\ADMIN\Documents\Development\chainsight-specs`:
   ```powershell
   git clone https://github.com/Xclusivkhodes/chainsight-specs.git
   cd chainsight-specs
   ```
3. **Initialize the SPECS Base Template packages in Lens Studio:**
   - Open Lens Studio 5.25+ -> **SPECS** -> **Base Template** -> **File > Save As** into a temp folder, then copy its `Packages/` folder (`SpectaclesInteractionKit.lspkg`, `SpectaclesUIKit.lspkg`) and `.mcp.json` into `chainsight-specs/` (or open `ChainSight.esproj` directly and install SIK + UI Kit from Asset Library).
   - Keep `ChainSight.esproj` open in Lens Studio so the Lens Studio MCP server is active.
4. **Start your coding agent with CLAD** inside `chainsight-specs/` (Claude Code, Codex, or Cursor following [developers.specs.com/docs/clad](https://developers.specs.com/docs/clad)).
5. **Run the exact Devpost Learn CLAD build prompt:**
   > Read devpost/design-brief.md and build it for SPECS. Follow the brief closely. Reuse the TypeScript logic in Assets/Scripts/Core/RepairWorkflow.ts and the @component scripts in Assets/Scripts/Components/. Build the real-scale virtual rear-wheel & derailleur repair stand, wire all SIK/UI Kit pinch targets and additive-safe spatial callouts, and get the basic flow working first, then add detail. Write and run LEAF tests for each of the 6 done criteria (matching leaf-scenarios/chainsight.leaf.json), and tell me which pass.
6. **Verify in Interactive Preview:**
   - Walk around with `WASD`, crouch/raise with `Q`/`E`, look around with right-drag, click to pinch.
   - Confirm all 6 done criteria pass visually and via LEAF.
7. **Record the <2 minute public YouTube demo video** using `devpost/demo-video-script.md` and commit the generated `Assets/Scene.scene`, `Packages/`, and LEAF test results back to `main`.
