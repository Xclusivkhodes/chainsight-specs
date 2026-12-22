import { Interactable } from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { InteractorEvent } from "SpectaclesInteractionKit.lspkg/Core/Interactor/InteractorEvent";
import {
  ChainSightSnapshot,
  ChainSightStateMachine,
  RepairPartKey,
} from "../Core/RepairWorkflow";
import { GazeAttentionCue } from "./GazeAttentionCue";

/**
 * Main SPECS controller for ChainSight.
 * Wires SIK Interactable pinch targets to the pure RepairWorkflow state machine
 * and shows only the single active part's real-scale spatial callout.
 */
@component
export class ChainSightController extends BaseScriptComponent {
  @input
  @allowUndefined
  @hint("Preview stand-in button: pinch to lock anchor onto the virtual drivetrain")
  scanButton: Interactable;

  @input
  @allowUndefined
  @hint("Primary forgiving pinch button (9 x 6 cm) beside the rear hub")
  nextButton: Interactable;

  @input
  @allowUndefined
  @hint("Back pinch button (7 x 5 cm)")
  backButton: Interactable;

  @input
  @allowUndefined
  @hint("Optional 'Why?' technique tip toggle (7 x 4.5 cm)")
  tipButton: Interactable;

  @input
  @allowUndefined
  @hint("Completion 'Start Over' pinch button")
  restartButton: Interactable;

  @input
  @allowUndefined
  @hint("SceneObject container for the Scan Drivetrain stand-in button")
  scanContainer: SceneObject;

  @input
  @allowUndefined
  @hint("SceneObject container for the active step controls (Next / Back / Why?)")
  controlsContainer: SceneObject;

  @input
  @allowUndefined
  @hint("Compact step cue text (max 4-6 words, off-white additive-safe)")
  stepCueText: Text;

  @input
  @allowUndefined
  @hint("Next button label text (switches to 'Finish & Reset' on Step 5)")
  nextButtonLabel: Text;

  @input
  @allowUndefined
  @hint("Container for the on-demand 1-line technique tip")
  tipContainer: SceneObject;

  @input
  @allowUndefined
  @hint("Text component for the 1-line technique tip")
  tipText: Text;

  @input
  @allowUndefined
  @hint("Completion banner container shown after Step 5")
  completionContainer: SceneObject;

  @input
  @allowUndefined
  @hint("Completion confirmation text")
  completionText: Text;

  @input
  @allowUndefined
  @hint("Step 1 spatial callout anchored on the quick-release lever")
  calloutQuickRelease: SceneObject;

  @input
  @allowUndefined
  @hint("Step 2 spatial callout anchored on the derailleur cage")
  calloutDerailleurCage: SceneObject;

  @input
  @allowUndefined
  @hint("Step 3 animated S-curve spatial callout through both jockey wheels")
  calloutJockeySCurve: SceneObject;

  @input
  @allowUndefined
  @hint("Step 4 alignment brackets on the rear wheel dropouts")
  calloutWheelDropouts: SceneObject;

  @input
  @allowUndefined
  @hint("Step 5 quarter-turn halo on the barrel adjuster")
  calloutBarrelAdjuster: SceneObject;

  @input
  @allowUndefined
  @hint("Optional GazeAttentionCue component for off-view chevron + chime")
  gazeCue: GazeAttentionCue;

  private readonly workflow = new ChainSightStateMachine();
  private partCallouts: Partial<Record<RepairPartKey, SceneObject>> = {};

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => {
      this.onStart();
    });
  }

  private onStart(): void {
    this.partCallouts = {
      quick_release: this.calloutQuickRelease,
      derailleur_cage: this.calloutDerailleurCage,
      jockey_s_curve: this.calloutJockeySCurve,
      wheel_dropouts: this.calloutWheelDropouts,
      barrel_adjuster: this.calloutBarrelAdjuster,
    };

    this.bindButton(this.scanButton, () => this.applySnapshot(this.workflow.scanDrivetrain()));
    this.bindButton(this.nextButton, () => this.applySnapshot(this.workflow.nextStep()));
    this.bindButton(this.backButton, () => this.applySnapshot(this.workflow.previousStep()));
    this.bindButton(this.tipButton, () => this.applySnapshot(this.workflow.toggleTip()));
    this.bindButton(this.restartButton, () => this.applySnapshot(this.workflow.reset()));

    this.applySnapshot(this.workflow.getSnapshot());
  }

  /** Allows voice recognition hooks to drive the exact same actions as SIK buttons. */
  public triggerVoicePhrase(phrase: string): void {
    const result = this.workflow.handleVoicePhrase(phrase);
    if (result.action !== "unknown") {
      this.applySnapshot(result.snapshot);
    }
  }

  private bindButton(button: Interactable | undefined, handler: () => void): void {
    if (!button) {
      return;
    }
    button.onInteractorTriggerStart((_event: InteractorEvent) => {
      handler();
    });
  }

  private applySnapshot(snapshot: ChainSightSnapshot): void {
    if (this.scanContainer) {
      this.scanContainer.enabled = snapshot.showScanButton;
    }
    if (this.controlsContainer) {
      this.controlsContainer.enabled = snapshot.showStepOverlay;
    }
    if (this.completionContainer) {
      this.completionContainer.enabled = snapshot.showCompletion;
    }
    if (this.completionText && snapshot.showCompletion) {
      this.completionText.text = snapshot.completionMessage;
    }

    if (this.stepCueText) {
      this.stepCueText.text = snapshot.cueBadgeText;
    }
    if (this.nextButtonLabel) {
      this.nextButtonLabel.text = snapshot.primaryButtonLabel;
    }

    if (this.tipContainer) {
      this.tipContainer.enabled = snapshot.showTip;
    }
    if (this.tipText) {
      this.tipText.text = snapshot.activeStep ? snapshot.activeStep.tip : "";
    }

    const activeKey = snapshot.activeStep ? snapshot.activeStep.partKey : null;
    const keys: RepairPartKey[] = [
      "quick_release",
      "derailleur_cage",
      "jockey_s_curve",
      "wheel_dropouts",
      "barrel_adjuster",
    ];
    for (const key of keys) {
      const obj = this.partCallouts[key];
      if (obj) {
        obj.enabled = snapshot.showStepOverlay && key === activeKey;
      }
    }

    if (this.gazeCue) {
      const activeObj = activeKey ? this.partCallouts[activeKey] : undefined;
      this.gazeCue.setActiveTarget(snapshot.showStepOverlay ? activeObj ?? null : null);
    }
  }
}
