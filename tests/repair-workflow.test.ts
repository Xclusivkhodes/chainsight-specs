import test from "node:test";
import assert from "node:assert/strict";
import {
  ADDITIVE_COLORS,
  ChainSightStateMachine,
  evaluateGazeAttention,
  parseVoicePhrase,
  relativeLuminance,
  REPAIR_STEPS,
  sampleSCurveWaypointCm,
  SPECS_COMFORT_CONSTANTS,
} from "../Assets/Scripts/Core/RepairWorkflow.ts";

test("DC-1: launches in awaiting_scan with only Scan Drivetrain visible", () => {
  const sm = new ChainSightStateMachine();
  const s = sm.getSnapshot();
  assert.equal(s.phase, "awaiting_scan");
  assert.equal(s.showScanButton, true);
  assert.equal(s.showStepOverlay, false);
  assert.equal(s.showTip, false);
  assert.equal(s.showCompletion, false);
  assert.equal(s.activeStep, null);
});

test("DC-2: scanning locks onto drivetrain and activates Step 1 only", () => {
  const sm = new ChainSightStateMachine();
  const s = sm.scanDrivetrain();
  assert.equal(s.phase, "guiding");
  assert.equal(s.showScanButton, false);
  assert.equal(s.showStepOverlay, true);
  assert.equal(s.activeStep?.stepNumber, 1);
  assert.equal(s.activeStep?.partKey, "quick_release");
  assert.match(s.cueBadgeText, /^1 \/ 5 · /);
  assert.equal(s.canGoBack, false);
});

test("DC-3: advances through all 5 steps (including Step 3 S-curve) and supports Back", () => {
  const sm = new ChainSightStateMachine();
  sm.scanDrivetrain();

  const step2 = sm.nextStep();
  assert.equal(step2.activeStep?.partKey, "derailleur_cage");
  assert.equal(step2.canGoBack, true);

  const step3 = sm.nextStep();
  assert.equal(step3.activeStep?.partKey, "jockey_s_curve");
  assert.equal(step3.activeStep?.visualStyle, "s_curve_pulse");

  const backTo2 = sm.previousStep();
  assert.equal(backTo2.activeStep?.partKey, "derailleur_cage");

  sm.nextStep(); // 3
  const step4 = sm.nextStep();
  assert.equal(step4.activeStep?.partKey, "wheel_dropouts");

  const step5 = sm.nextStep();
  assert.equal(step5.activeStep?.partKey, "barrel_adjuster");
  assert.equal(step5.primaryButtonLabel, "Finish & Reset");
});

test("DC-4: Why? tip toggles on demand and auto-hides on step change", () => {
  const sm = new ChainSightStateMachine();
  sm.scanDrivetrain();
  assert.equal(sm.getSnapshot().showTip, false);

  assert.equal(sm.toggleTip().showTip, true);
  assert.equal(sm.toggleTip().showTip, false);
  assert.equal(sm.toggleTip().showTip, true);

  // Advancing to next step must automatically hide the tip
  const next = sm.nextStep();
  assert.equal(next.showTip, false);
});

test("DC-5: off-view gaze cue triggers chevron direction and cooldown-gated chime", () => {
  const base = {
    cameraPos: { x: 0, y: 85, z: 80 },
    cameraForward: { x: 0, y: 0, z: -1 },
    cameraRight: { x: 1, y: 0, z: 0 },
    cameraUp: { x: 0, y: 1, z: 0 },
    targetPos: { x: 0, y: 85, z: 0 },
    lastChimeSec: -10,
  };

  // Looking directly at the hub -> hidden, no chime
  const centered = evaluateGazeAttention({ ...base, nowSec: 1.0 });
  assert.equal(centered.isOffView, false);
  assert.equal(centered.direction, "none");
  assert.equal(centered.shouldChime, false);

  // Turned 45 degrees left (target is now to the wearer's right) -> right chevron + chime
  const turnedLeft = evaluateGazeAttention({
    ...base,
    cameraForward: { x: -Math.SQRT1_2, y: 0, z: -Math.SQRT1_2 },
    cameraRight: { x: Math.SQRT1_2, y: 0, z: -Math.SQRT1_2 },
    nowSec: 2.0,
  });
  assert.equal(turnedLeft.isOffView, true);
  assert.equal(turnedLeft.direction, "right");
  assert.equal(turnedLeft.shouldChime, true);

  // Still off-view 1 second later -> chevron stays, chime suppressed by 4s cooldown
  const withinCooldown = evaluateGazeAttention({
    ...base,
    cameraForward: { x: -Math.SQRT1_2, y: 0, z: -Math.SQRT1_2 },
    cameraRight: { x: Math.SQRT1_2, y: 0, z: -Math.SQRT1_2 },
    nowSec: 3.0,
    lastChimeSec: 2.0,
  });
  assert.equal(withinCooldown.isOffView, true);
  assert.equal(withinCooldown.shouldChime, false);
});

test("DC-6: completing Step 5 shows confirmation and reset returns to awaiting_scan", () => {
  const sm = new ChainSightStateMachine();
  sm.scanDrivetrain();
  for (let i = 0; i < REPAIR_STEPS.length; i++) {
    sm.nextStep();
  }
  const done = sm.getSnapshot();
  assert.equal(done.phase, "completed");
  assert.equal(done.showCompletion, true);
  assert.equal(done.showStepOverlay, false);
  assert.equal(done.completionMessage, "Chain aligned — spin pedals once");

  const reset = sm.reset();
  assert.equal(reset.phase, "awaiting_scan");
  assert.equal(reset.showScanButton, true);
  assert.equal(reset.showCompletion, false);
});

test("AR ergonomics: every callout fits inside SPECS 80cm safe FOV envelope and uses high-luminance additive colors", () => {
  const halfW = SPECS_COMFORT_CONSTANTS.safeEnvelopeCm.widthCm / 2;
  const halfH = SPECS_COMFORT_CONSTANTS.safeEnvelopeCm.heightCm / 2;

  for (const step of REPAIR_STEPS) {
    assert.ok(
      Math.abs(step.anchorOffsetCm.x) + step.calloutSizeCm.width / 2 <= halfW,
      `Step ${step.id} exceeds horizontal FOV safe envelope`
    );
    assert.ok(
      Math.abs(step.anchorOffsetCm.y) + step.calloutSizeCm.height / 2 <= halfH,
      `Step ${step.id} exceeds vertical FOV safe envelope`
    );
    assert.ok(step.cue.split(" ").length <= 6, `Step ${step.id} cue should stay <= 6 words`);
  }

  for (const [name, color] of Object.entries(ADDITIVE_COLORS)) {
    const lum = relativeLuminance(color);
    assert.ok(lum >= 0.6, `Additive color ${name} luminance (${lum.toFixed(2)}) is too dark for SPECS waveguide`);
  }
});

test("S-curve chain routing path stays within 14 cm tall x 6 cm wide real-scale bounds", () => {
  const start = sampleSCurveWaypointCm(0);
  const mid = sampleSCurveWaypointCm(0.5);
  const end = sampleSCurveWaypointCm(1);
  assert.equal(start.y, 7);
  assert.equal(mid.y, 0);
  assert.equal(end.y, -7);

  for (let i = 0; i <= 20; i++) {
    const pt = sampleSCurveWaypointCm(i / 20);
    assert.ok(Math.abs(pt.x) <= 3.001);
    assert.ok(Math.abs(pt.y) <= 7.001);
  }
});

test("Voice aliases map cleanly to button actions", () => {
  assert.equal(parseVoicePhrase("  Scan Drivetrain "), "scan");
  assert.equal(parseVoicePhrase("DONE"), "next");
  assert.equal(parseVoicePhrase("Back"), "back");
  assert.equal(parseVoicePhrase("Why?"), "tip");
  assert.equal(parseVoicePhrase("Start Over"), "reset");
  assert.equal(parseVoicePhrase("nonsense"), "unknown");

  const sm = new ChainSightStateMachine();
  assert.equal(sm.handleVoicePhrase("scan").snapshot.phase, "guiding");
  assert.equal(sm.handleVoicePhrase("next").snapshot.activeStep?.stepNumber, 2);
});
