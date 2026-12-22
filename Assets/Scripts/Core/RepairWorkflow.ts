export type RepairPhase = "awaiting_scan" | "guiding" | "completed";

export type RepairPartKey =
  | "quick_release"
  | "derailleur_cage"
  | "jockey_s_curve"
  | "wheel_dropouts"
  | "barrel_adjuster";

export type CalloutVisualStyle =
  | "ring_arc"
  | "pull_arrow"
  | "s_curve_pulse"
  | "alignment_brackets"
  | "turn_halo";

export type AdditiveColorKey = "amber" | "cyan" | "emerald" | "offWhite";

export interface Vec3Cm {
  x: number;
  y: number;
  z: number;
}

export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
  hex: string;
}

export interface RepairStep {
  id: string;
  stepNumber: number;
  partKey: RepairPartKey;
  partName: string;
  cue: string;
  tip: string;
  colorKey: AdditiveColorKey;
  visualStyle: CalloutVisualStyle;
  /** Offset in centimeters relative to the rear axle hub center. */
  anchorOffsetCm: Vec3Cm;
  /** Callout footprint in centimeters (must fit well within SPECS FOV). */
  calloutSizeCm: { width: number; height: number };
}

export const SPECS_COMFORT_CONSTANTS = {
  workingDistanceCm: 80,
  hubHeightCm: 85,
  usableFovAt80Cm: { widthCm: 55, heightCm: 38 },
  safeEnvelopeCm: { widthCm: 48, heightCm: 36 },
  offViewAngleDeg: 25,
  chimeCooldownSec: 4.0,
  completionDisplaySec: 4.0,
} as const;

/**
 * Additive waveguide-safe high-luminance colors.
 * Black renders as transparent on SPECS, so every active color keeps high luminance.
 */
export const ADDITIVE_COLORS: Record<AdditiveColorKey, RgbaColor> = {
  amber: { r: 1.0, g: 0.69, b: 0.125, a: 1.0, hex: "#FFB020" },
  cyan: { r: 0.22, g: 0.91, b: 1.0, a: 1.0, hex: "#38E8FF" },
  emerald: { r: 0.204, g: 0.827, b: 0.6, a: 1.0, hex: "#34D399" },
  offWhite: { r: 0.973, g: 0.98, b: 0.988, a: 1.0, hex: "#F8FAFC" },
};

export function relativeLuminance(color: Pick<RgbaColor, "r" | "g" | "b">): number {
  return 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;
}

export const REPAIR_STEPS: readonly RepairStep[] = [
  {
    id: "quick_release_open",
    stepNumber: 1,
    partKey: "quick_release",
    partName: "Quick-Release Lever",
    cue: "Open quick-release lever",
    tip: "Shift to the smallest rear cog first so the chain has zero tension.",
    colorKey: "amber",
    visualStyle: "ring_arc",
    anchorOffsetCm: { x: -8, y: 0, z: 3 },
    calloutSizeCm: { width: 7, height: 7 },
  },
  {
    id: "derailleur_cage_pull",
    stepNumber: 2,
    partKey: "derailleur_cage",
    partName: "Derailleur Cage",
    cue: "Pull cage back, drop wheel",
    tip: "Hold the lower cage body—not the greasy chain—to clear the cassette cleanly.",
    colorKey: "cyan",
    visualStyle: "pull_arrow",
    anchorOffsetCm: { x: 4, y: -10, z: 3 },
    calloutSizeCm: { width: 11, height: 6 },
  },
  {
    id: "jockey_s_curve_route",
    stepNumber: 3,
    partKey: "jockey_s_curve",
    partName: "Jockey Wheel S-Curve",
    cue: "Thread S-curve through both pulleys",
    tip: "Pass inside the metal cage tab; routing outside it causes constant grinding.",
    colorKey: "emerald",
    visualStyle: "s_curve_pulse",
    anchorOffsetCm: { x: 5, y: -9, z: 4 },
    calloutSizeCm: { width: 6, height: 14 },
  },
  {
    id: "wheel_seat_and_lock",
    stepNumber: 4,
    partKey: "wheel_dropouts",
    partName: "Wheel Dropouts & Skewer",
    cue: "Seat axle flush, close lever",
    tip: "Press down on the saddle lightly so both axle ends sit square in the dropouts.",
    colorKey: "amber",
    visualStyle: "alignment_brackets",
    anchorOffsetCm: { x: 0, y: 2, z: 3 },
    calloutSizeCm: { width: 10, height: 6 },
  },
  {
    id: "barrel_adjuster_index",
    stepNumber: 5,
    partKey: "barrel_adjuster",
    partName: "Barrel Adjuster",
    cue: "Quarter-turn barrel until quiet",
    tip: "Turn counter-clockwise to tighten cable tension if shifts hesitate going up.",
    colorKey: "cyan",
    visualStyle: "turn_halo",
    anchorOffsetCm: { x: 9, y: -4, z: 3 },
    calloutSizeCm: { width: 5, height: 5 },
  },
] as const;

export interface ChainSightSnapshot {
  phase: RepairPhase;
  stepIndex: number;
  totalSteps: number;
  activeStep: RepairStep | null;
  showScanButton: boolean;
  showStepOverlay: boolean;
  showTip: boolean;
  showCompletion: boolean;
  canGoBack: boolean;
  primaryButtonLabel: string;
  cueBadgeText: string;
  completionMessage: string;
}

export type VoiceAction = "scan" | "next" | "back" | "tip" | "reset" | "unknown";

const VOICE_PHRASE_MAP: Record<string, VoiceAction> = {
  scan: "scan",
  "scan drivetrain": "scan",
  start: "scan",
  next: "next",
  "next step": "next",
  done: "next",
  continue: "next",
  back: "back",
  previous: "back",
  tip: "tip",
  why: "tip",
  "why?": "tip",
  reset: "reset",
  "start over": "reset",
};

export function parseVoicePhrase(phrase: string): VoiceAction {
  const normalized = phrase.trim().toLowerCase().replace(/\s+/g, " ");
  return VOICE_PHRASE_MAP[normalized] ?? "unknown";
}

export class ChainSightStateMachine {
  private phase: RepairPhase = "awaiting_scan";
  private stepIndex = 0;
  private tipVisible = false;

  scanDrivetrain(): ChainSightSnapshot {
    if (this.phase === "awaiting_scan") {
      this.phase = "guiding";
      this.stepIndex = 0;
      this.tipVisible = false;
    }
    return this.getSnapshot();
  }

  nextStep(): ChainSightSnapshot {
    if (this.phase !== "guiding") {
      return this.getSnapshot();
    }
    this.tipVisible = false;
    if (this.stepIndex < REPAIR_STEPS.length - 1) {
      this.stepIndex += 1;
    } else {
      this.phase = "completed";
    }
    return this.getSnapshot();
  }

  previousStep(): ChainSightSnapshot {
    if (this.phase === "completed") {
      this.phase = "guiding";
      this.stepIndex = REPAIR_STEPS.length - 1;
      this.tipVisible = false;
      return this.getSnapshot();
    }
    if (this.phase !== "guiding") {
      return this.getSnapshot();
    }
    if (this.stepIndex > 0) {
      this.stepIndex -= 1;
      this.tipVisible = false;
    }
    return this.getSnapshot();
  }

  toggleTip(): ChainSightSnapshot {
    if (this.phase === "guiding") {
      this.tipVisible = !this.tipVisible;
    }
    return this.getSnapshot();
  }

  reset(): ChainSightSnapshot {
    this.phase = "awaiting_scan";
    this.stepIndex = 0;
    this.tipVisible = false;
    return this.getSnapshot();
  }

  handleVoicePhrase(phrase: string): { action: VoiceAction; snapshot: ChainSightSnapshot } {
    const action = parseVoicePhrase(phrase);
    switch (action) {
      case "scan":
        return { action, snapshot: this.scanDrivetrain() };
      case "next":
        return { action, snapshot: this.nextStep() };
      case "back":
        return { action, snapshot: this.previousStep() };
      case "tip":
        return { action, snapshot: this.toggleTip() };
      case "reset":
        return { action, snapshot: this.reset() };
      default:
        return { action: "unknown", snapshot: this.getSnapshot() };
    }
  }

  getSnapshot(): ChainSightSnapshot {
    const isGuiding = this.phase === "guiding";
    const activeStep = isGuiding ? REPAIR_STEPS[this.stepIndex] : null;
    const isLastStep = isGuiding && this.stepIndex === REPAIR_STEPS.length - 1;

    return {
      phase: this.phase,
      stepIndex: this.stepIndex,
      totalSteps: REPAIR_STEPS.length,
      activeStep,
      showScanButton: this.phase === "awaiting_scan",
      showStepOverlay: isGuiding,
      showTip: isGuiding && this.tipVisible,
      showCompletion: this.phase === "completed",
      canGoBack: isGuiding && this.stepIndex > 0,
      primaryButtonLabel: isLastStep ? "Finish & Reset" : "Next Step",
      cueBadgeText: activeStep
        ? `${activeStep.stepNumber} / ${REPAIR_STEPS.length} · ${activeStep.cue}`
        : "",
      completionMessage: "Chain aligned — spin pedals once",
    };
  }
}

export type GazeDirection = "none" | "left" | "right" | "up" | "down";

export interface GazeAttentionInput {
  cameraPos: Vec3Cm;
  cameraForward: Vec3Cm;
  cameraRight: Vec3Cm;
  cameraUp: Vec3Cm;
  targetPos: Vec3Cm;
  nowSec: number;
  lastChimeSec: number;
  thresholdDeg?: number;
  cooldownSec?: number;
}

export interface GazeAttentionResult {
  angleDeg: number;
  isOffView: boolean;
  direction: GazeDirection;
  shouldChime: boolean;
}

function dot(a: Vec3Cm, b: Vec3Cm): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function normalize(v: Vec3Cm): Vec3Cm {
  const len = Math.hypot(v.x, v.y, v.z);
  if (len <= 1e-6) {
    return { x: 0, y: 0, z: -1 };
  }
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

export function evaluateGazeAttention(input: GazeAttentionInput): GazeAttentionResult {
  const thresholdDeg = input.thresholdDeg ?? SPECS_COMFORT_CONSTANTS.offViewAngleDeg;
  const cooldownSec = input.cooldownSec ?? SPECS_COMFORT_CONSTANTS.chimeCooldownSec;

  const toTarget = normalize({
    x: input.targetPos.x - input.cameraPos.x,
    y: input.targetPos.y - input.cameraPos.y,
    z: input.targetPos.z - input.cameraPos.z,
  });
  const fwd = normalize(input.cameraForward);
  const right = normalize(input.cameraRight);
  const up = normalize(input.cameraUp);

  const cosAngle = Math.max(-1, Math.min(1, dot(fwd, toTarget)));
  const angleDeg = (Math.acos(cosAngle) * 180) / Math.PI;
  const isOffView = angleDeg > thresholdDeg;

  if (!isOffView) {
    return { angleDeg, isOffView: false, direction: "none", shouldChime: false };
  }

  const rightProj = dot(right, toTarget);
  const upProj = dot(up, toTarget);
  let direction: GazeDirection;
  if (Math.abs(rightProj) >= Math.abs(upProj)) {
    direction = rightProj >= 0 ? "right" : "left";
  } else {
    direction = upProj >= 0 ? "up" : "down";
  }

  const shouldChime = input.nowSec - input.lastChimeSec >= cooldownSec;
  return { angleDeg, isOffView: true, direction, shouldChime };
}

/**
 * Samples a real-scale S-curve (14 cm tall × 6 cm wide) representing the chain path
 * over the upper derailleur jockey wheel and under the lower jockey wheel.
 * Parameter t in [0, 1] moves from cassette exit -> upper pulley -> lower pulley -> chainring return.
 */
export function sampleSCurveWaypointCm(t: number): Vec3Cm {
  const clamped = Math.max(0, Math.min(1, t));
  const y = 7 - clamped * 14; // +7 cm (top) down to -7 cm (bottom)
  const x = Math.sin(clamped * Math.PI * 2) * 3; // +/- 3 cm S-bend around the two pulleys
  const z = 0;
  return { x, y, z };
}
